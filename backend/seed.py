"""
Live ingestion from the WordPress REST API of ronald-delacruz.pe.
- seed_base(db): fast curated base (settings, pillars, specializations, certifications,
  and curated faqs/videos/articles as fallback). Called on every startup.
- ingest_wordpress(db): paginated download of 100% of posts, real videos and the
  real FAQs (page 2924). Replaces articles/videos/faqs with real data. Heavy; run once.
Sanitizes designplay.art -> ronald-delacruz.pe, cleans Kadence video popups and galleries,
strips Lorem ipsum / hidden Elementor blocks.
"""
import os
import re
import asyncio
from pathlib import Path
from datetime import datetime, timezone

import httpx
from bs4 import BeautifulSoup
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

ROOT = Path(__file__).parent
load_dotenv(ROOT / ".env")

from data import content as C  # noqa: E402

WP = "https://ronald-delacruz.pe/wp-json/wp/v2"
HEADERS = {"User-Agent": "Mozilla/5.0 (compatible; RDC-Migrator/1.0)"}

VIDEO_MAP = {
    3376: {"thumb": "ron7.jpg", "category": "Analítica Web", "mp4": "2025/07/Meta-Performance-Marketing-Summit-2025-San-Jose-California.mp4"},
    3375: {"thumb": "ron6.jpg", "category": "Email Marketing", "mp4": "2025/01/Tips-para-vender-con-publicidad-digital-1-1.mp4"},
    3373: {"thumb": "ron5.jpg", "category": "GOOGLE ANALYTICS", "mp4": "2025/07/Tips-para-aumentar-la-visibilidad-de-mi-negocio-online.mp4"},
    3372: {"thumb": "ron4.jpg", "category": "Inteligencia Artificial", "mp4": "2025/07/Meta-Performance-Marketing-Summit-2025-San-Jose-California-1.mp4"},
    3211: {"thumb": "ron3.jpg", "category": "Social Media Analytics", "mp4": "2025/07/Meta-Performance-Marketing-Summit-2025-San-Jose-California-2.mp4"},
    3210: {"thumb": "ron2.jpg", "category": "Publicidad Digital", "mp4": "2025/01/Tips-para-vender-con-publicidad-digital-1.mp4"},
    3167: {"thumb": "ron1.png", "category": "SEO", "mp4": "2025/07/Tips-para-aumentar-la-visibilidad-de-mi-negocio-online.mp4"},
}
UPLOADS_BASE = "https://ronald-delacruz.pe/wp-content/uploads/"
THUMB_BASE = "https://ronald-delacruz.pe/wp-content/uploads/2025/03/"


def slugify(text, fallback=""):
    text = re.sub(r"<[^>]+>", "", text or "")
    text = text.encode("ascii", "ignore").decode("ascii")  # drop emojis/accents loss ok for slug
    text = re.sub(r"[^a-zA-Z0-9\s-]", "", text).strip().lower()
    text = re.sub(r"[\s_-]+", "-", text).strip("-")
    return text or fallback


def strip_tags(html):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", html or "")).strip()


def sanitize_html(html):
    if not html:
        return ""
    html = html.replace("ronald-delacruz.designplay.art", "ronald-delacruz.pe")
    soup = BeautifulSoup(html, "lxml")
    # remove Kadence video popup links (broken giant SVG icon), keep poster + <video>
    for a in soup.select("a.kadence-video-popup-link"):
        a.decompose()
    for svg in soup.find_all("svg"):
        svg.decompose()
    # strip hidden Elementor / Lorem ipsum blocks
    for el in soup.select('[class*="elementor-hidden-desktop"]'):
        el.decompose()
    for el in list(soup.find_all(True)):
        txt = el.get_text(" ", strip=True).lower()
        if txt.startswith("lorem ipsum") and len(txt) < 1200:
            el.decompose()
    out = str(soup)
    out = re.sub(r"(?is)lorem ipsum[^<]{0,1200}", "", out)
    body = soup.body
    return str(body)[6:-7] if body else out


async def _wp_all(client, endpoint, params=None):
    params = dict(params or {})
    params["per_page"] = 100
    items, page = [], 1
    while True:
        params["page"] = page
        try:
            r = await client.get(f"{WP}/{endpoint}", params=params)
        except Exception as e:
            print(f"[wp] {endpoint} page {page} error: {e}")
            break
        if r.status_code != 200:
            break
        batch = r.json()
        if not batch:
            break
        items.extend(batch)
        total_pages = int(r.headers.get("X-WP-TotalPages", page))
        if page >= total_pages:
            break
        page += 1
    return items


async def seed_base(db):
    now = datetime.now(timezone.utc).isoformat()
    existing = await db.settings.find_one({"_id": "site_settings"})
    if not existing:
        await db.settings.insert_one({
            "_id": "site_settings",
            "n8n_webhook_url": os.environ.get("N8N_WEBHOOK_URL", ""),
            "n8n_webhook_secret": os.environ.get("N8N_WEBHOOK_SECRET", ""),
            "resend_enabled": True, "site": C.SITE, "wp_ingested": False, "updated_at": now,
        })
    else:
        await db.settings.update_one({"_id": "site_settings"}, {"$set": {"site": C.SITE}})

    await db.pillars.delete_many({})
    await db.pillars.insert_many([dict(p) for p in C.PILLARS])
    await db.specializations.delete_many({})
    await db.specializations.insert_many([dict(s) for s in C.SPECIALIZATIONS])
    for c in C.CERTIFICATIONS:
        d = dict(c); d["updated_at"] = now
        await db.certifications.update_one({"slug": d["slug"]}, {"$set": d}, upsert=True)

    # fallback content only if collections are empty (real data comes from WP ingest)
    if await db.faqs.count_documents({}) == 0:
        faqs = []
        for i, f in enumerate(C.FAQS):
            d = dict(f); d["id"] = f"faq-{i+1}"; d["order"] = i
            faqs.append(d)
        await db.faqs.insert_many(faqs)
    if await db.videos.count_documents({}) == 0:
        for v in C.VIDEOS:
            await db.videos.update_one({"slug": v["slug"]}, {"$set": dict(v)}, upsert=True)
    if await db.articles.count_documents({}) == 0:
        for a in C.ARTICLES:
            d = dict(a); d["updated_at"] = now
            await db.articles.update_one({"slug": d["slug"]}, {"$set": d}, upsert=True)


async def ingest_wordpress(db):
    now = datetime.now(timezone.utc).isoformat()
    async with httpx.AsyncClient(timeout=60, follow_redirects=True, headers=HEADERS) as client:
        posts = await _wp_all(client, "posts", {"_embed": 1})
        videos = await _wp_all(client, "videos", {"_embed": 1})
        try:
            faq_page = (await client.get(f"{WP}/pages/2924")).json()
        except Exception:
            faq_page = None

    # ----- POSTS (100% of blog) -----
    articles = []
    for p in posts:
        slug = p.get("slug")
        if not slug or slug == "sample-page":
            continue
        emb = p.get("_embedded", {})
        cats, tags = [], []
        for grp in emb.get("wp:term", []):
            for t in grp:
                tax = t.get("taxonomy")
                if tax == "category":
                    cats.append(t.get("name"))
                elif tax == "post_tag":
                    tags.append(t.get("name"))
        hero = ""
        fm = emb.get("wp:featuredmedia")
        if fm and isinstance(fm, list) and fm[0].get("source_url"):
            hero = fm[0]["source_url"].replace("ronald-delacruz.designplay.art", "ronald-delacruz.pe")
        content = sanitize_html(p.get("content", {}).get("rendered", ""))
        excerpt = strip_tags(p.get("excerpt", {}).get("rendered", ""))[:280]
        articles.append({
            "slug": slug,
            "title": strip_tags(p.get("title", {}).get("rendered", "")),
            "category": cats[0] if cats else "Blog",
            "categories": cats,
            "excerpt": excerpt,
            "tldr": excerpt[:240],
            "hero_image": hero or C.ARTICLES[0]["hero_image"],
            "date": (p.get("date") or now)[:10],
            "modified": (p.get("modified") or now)[:10],
            "read_time": f"{max(3, len(strip_tags(content))//1100)} min",
            "tags": tags,
            "content_html": content,
            "updated_at": now,
        })
    if articles:
        await db.articles.delete_many({})
        for a in articles:
            await db.articles.update_one({"slug": a["slug"]}, {"$set": a}, upsert=True)

    # ----- VIDEOS (7 real) -----
    vids = []
    for v in videos:
        vid = v.get("id")
        if vid not in VIDEO_MAP:
            continue
        m = VIDEO_MAP[vid]
        title = strip_tags(v.get("title", {}).get("rendered", "")).replace("📢", "").strip()
        vids.append({
            "slug": slugify(title, fallback=f"video-{vid}"),
            "wp_id": vid,
            "title": title,
            "category": m["category"],
            "thumbnail": THUMB_BASE + m["thumb"],
            "video_url": UPLOADS_BASE + m["mp4"],
            "youtube_id": "",
            "content_html": sanitize_html(v.get("content", {}).get("rendered", "")),
            "description": strip_tags(v.get("content", {}).get("rendered", ""))[:220],
            "updated_at": now,
        })
    if vids:
        await db.videos.delete_many({})
        for v in vids:
            await db.videos.update_one({"slug": v["slug"]}, {"$set": v}, upsert=True)

    # ----- FAQs (real, page 2924) -----
    faqs = []
    if faq_page and faq_page.get("content"):
        soup = BeautifulSoup(faq_page["content"]["rendered"], "lxml")
        for i, d in enumerate(soup.select("details.e-n-accordion-item")):
            q = d.select_one(".e-n-accordion-item-title-text")
            qtext = q.get_text(" ", strip=True) if q else None
            if not qtext:
                continue
            summ = d.find("summary")
            if summ:
                summ.extract()
            atext = d.get_text(" ", strip=True)
            if "lorem ipsum" in (atext or "").lower() or not atext:
                continue
            faqs.append({"id": f"faq-{i+1}", "order": i, "category": "Preguntas Frecuentes", "question": qtext, "answer": atext})
    if faqs:
        await db.faqs.delete_many({})
        await db.faqs.insert_many(faqs)

    await db.settings.update_one({"_id": "site_settings"}, {"$set": {"wp_ingested": True, "wp_ingested_at": now}})
    print(f"[ingest] posts inserted: {len(articles)} | videos: {len(vids)} | faqs: {len(faqs)}")
    return {"posts": len(articles), "videos": len(vids), "faqs": len(faqs)}


# Backwards-compatible name used by server startup
async def seed_content(db):
    await seed_base(db)


async def main():
    client = AsyncIOMotorClient(os.environ["MONGO_URL"])
    db = client[os.environ["DB_NAME"]]
    await seed_base(db)
    res = await ingest_wordpress(db)
    total_posts = await db.articles.count_documents({})
    print(f"[seed] TOTAL posts in MongoDB: {total_posts}")
    print(f"[seed] videos: {await db.videos.count_documents({})} | faqs: {await db.faqs.count_documents({})} | certs: {await db.certifications.count_documents({})}")
    client.close()


if __name__ == "__main__":
    asyncio.run(main())
