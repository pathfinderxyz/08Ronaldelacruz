# La versión que se sube a Hostinger está en /hostinger (PHP 8 + MySQL).
# Este servidor FastAPI queda como referencia del diseño anterior.
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import os
import csv
import io
import uuid
import asyncio
import logging
from datetime import datetime, timezone
from typing import Optional, List, Any

from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, BackgroundTasks, Response
from fastapi.responses import PlainTextResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr, Field

import auth
import webhook_dispatcher as wh
import emailer
from data import content as C
from seed import seed_content, ingest_wordpress

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

app = FastAPI(title="Ronald De la Cruz API")
api = APIRouter(prefix="/api")

BONUSES = C.BONUSES


# ---------- Models ----------
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class LeadRequest(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    company: Optional[str] = None
    cargo: Optional[str] = None
    profile_tier: Optional[str] = None
    inquiry_type: Optional[str] = None
    message: Optional[str] = None
    source_url: Optional[str] = None
    certification_slug: Optional[str] = None
    tool_name: Optional[str] = None
    tool_inputs_and_results: Optional[dict] = None
    event_type: str = "lead_contact"
    consent: bool = True


class NewsletterRequest(BaseModel):
    email: EmailStr
    name: Optional[str] = None
    source_url: Optional[str] = None


class SettingsUpdate(BaseModel):
    n8n_webhook_url: Optional[str] = None
    n8n_webhook_secret: Optional[str] = None
    resend_enabled: Optional[bool] = None


class ArticleUpsert(BaseModel):
    slug: str
    title: str
    category: str = "Blog"
    excerpt: str = ""
    tldr: str = ""
    hero_image: str = ""
    date: str = ""
    read_time: str = "6 min"
    tags: List[str] = []
    content_html: str = ""
    video_url: Optional[str] = None


class VideoUpsert(BaseModel):
    slug: str
    title: str
    category: str
    youtube_id: str = ""
    video_url: Optional[str] = None
    thumbnail: Optional[str] = None
    description: str = ""


class FaqUpsert(BaseModel):
    id: Optional[str] = None
    category: str
    question: str
    answer: str
    order: int = 0


class CertificationUpdate(BaseModel):
    title: Optional[str] = None
    tldr: Optional[str] = None
    questions: Optional[List[dict]] = None


# ---------- Auth ----------
async def get_current_user(request: Request) -> dict:
    token = None
    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="No autenticado")
    try:
        payload = auth.decode_token(token)
    except Exception:
        raise HTTPException(status_code=401, detail="Token inválido o expirado")
    user = await db.users.find_one({"id": payload.get("sub")}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Usuario no encontrado")
    return user


async def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Se requiere acceso de administrador")
    return user


@api.post("/auth/login")
async def login(body: LoginRequest):
    user = await db.users.find_one({"email": body.email.lower()})
    if not user or not auth.verify_password(body.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Credenciales incorrectas")
    token = auth.create_access_token(user["id"], user["email"], user.get("role", "user"))
    return {"access_token": token, "user": {"id": user["id"], "email": user["email"], "name": user.get("name"), "role": user.get("role")}}


@api.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return user


# ---------- Public content ----------
@api.get("/config")
async def get_config():
    settings = await db.settings.find_one({"_id": "site_settings"}, {"_id": 0}) or {}
    return {
        "site": settings.get("site", C.SITE),
        "stats": C.SITE["stats"],
        "specializations": [s for s in await db.specializations.find({}, {"_id": 0}).to_list(50)],
        "pillars": [p for p in await db.pillars.find({}, {"_id": 0}).to_list(50)],
        "profiles": C.PROFILES,
        "tools": C.TOOLS_META,
        "bonuses": C.BONUSES,
        "video_categories": C.VIDEO_CATEGORIES,
    }


@api.get("/articles")
async def list_articles(category: Optional[str] = None, q: Optional[str] = None):
    query = {}
    if category and category != "Todos":
        query["category"] = category
    if q:
        query["$or"] = [{"title": {"$regex": q, "$options": "i"}}, {"excerpt": {"$regex": q, "$options": "i"}}]
    items = await db.articles.find(query, {"_id": 0, "content_html": 0}).to_list(500)
    items.sort(key=lambda x: x.get("date", ""), reverse=True)
    cats = await db.articles.distinct("category")
    return {"articles": items, "categories": ["Todos"] + sorted(cats)}


@api.get("/articles/{slug}")
async def get_article(slug: str):
    art = await db.articles.find_one({"slug": slug}, {"_id": 0})
    if not art:
        raise HTTPException(status_code=404, detail="Artículo no encontrado")
    related = await db.articles.find({"slug": {"$ne": slug}, "category": art.get("category")}, {"_id": 0, "content_html": 0}).to_list(3)
    return {"article": art, "related": related}


@api.get("/videos")
async def list_videos(category: Optional[str] = None, q: Optional[str] = None):
    query = {}
    if category and category != "Todos":
        query["category"] = category
    if q:
        query["$or"] = [{"title": {"$regex": q, "$options": "i"}}, {"description": {"$regex": q, "$options": "i"}}]
    items = await db.videos.find(query, {"_id": 0}).to_list(200)
    return {"videos": items, "categories": C.VIDEO_CATEGORIES}


@api.get("/videos/{slug}")
async def get_video(slug: str):
    v = await db.videos.find_one({"slug": slug}, {"_id": 0})
    if not v:
        raise HTTPException(status_code=404, detail="Video no encontrado")
    return {"video": v}


@api.get("/certifications")
async def list_certifications():
    items = await db.certifications.find({}, {"_id": 0}).to_list(50)
    out = []
    for c in items:
        out.append({"slug": c["slug"], "title": c["title"], "category": c.get("category"), "icon": c.get("icon"), "tldr": c.get("tldr"), "total_questions": len(c.get("questions", []))})
    order = [c["slug"] for c in C.CERTIFICATIONS]
    out.sort(key=lambda x: order.index(x["slug"]) if x["slug"] in order else 99)
    return {"certifications": out, "stats": C.SITE["stats"], "ebooks": C.SITE["ebooks"]}


@api.get("/certifications/{slug}")
async def get_certification(slug: str):
    c = await db.certifications.find_one({"slug": slug}, {"_id": 0})
    if not c:
        raise HTTPException(status_code=404, detail="Certificación no encontrada")
    preview = c.get("questions", [])[:4]
    nav = await db.certifications.find({}, {"_id": 0, "slug": 1, "title": 1, "icon": 1, "category": 1}).to_list(50)
    order = [x["slug"] for x in C.CERTIFICATIONS]
    nav.sort(key=lambda x: order.index(x["slug"]) if x["slug"] in order else 99)
    return {
        "slug": c["slug"], "title": c["title"], "category": c.get("category"), "icon": c.get("icon"),
        "tldr": c.get("tldr"), "preview_questions": preview, "total_questions": len(c.get("questions", [])),
        "nav": nav,
    }


@api.post("/certifications/{slug}/unlock")
async def unlock_certification(slug: str, body: LeadRequest, background: BackgroundTasks):
    c = await db.certifications.find_one({"slug": slug}, {"_id": 0})
    if not c:
        raise HTTPException(status_code=404, detail="Certificación no encontrada")
    bonus = BONUSES.get(body.profile_tier or "", "")
    lead = await _save_lead(body, event_type="certification_unlock", certification_slug=slug, assigned_bonus=bonus)
    background.add_task(wh.dispatch_event, db, "certification_unlock",
                        lead, {"source_url": body.source_url, "certification_slug": slug, "assigned_bonus": bonus})
    background.add_task(emailer.send_lead_confirmation, lead, bonus)
    return {
        "unlocked": True,
        "assigned_bonus": bonus,
        "profile_tier": body.profile_tier,
        "questions": c.get("questions", []),
        "show_strategy_cta": body.profile_tier == "gerente_cmo",
    }


@api.get("/faqs")
async def list_faqs():
    items = await db.faqs.find({}, {"_id": 0}).to_list(200)
    items.sort(key=lambda x: x.get("order", 0))
    cats = []
    for f in items:
        if f["category"] not in cats:
            cats.append(f["category"])
    return {"faqs": items, "categories": cats}


# ---------- Lead capture / events ----------
async def _save_lead(body: LeadRequest, event_type: str, certification_slug=None, assigned_bonus=None) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    lead = {
        "id": str(uuid.uuid4()),
        "name": body.name,
        "email": body.email.lower(),
        "phone": body.phone,
        "company": body.company,
        "cargo": body.cargo,
        "profile_tier": body.profile_tier,
        "inquiry_type": body.inquiry_type,
        "message": body.message,
        "event_type": event_type,
        "source_url": body.source_url,
        "certification_slug": certification_slug or body.certification_slug,
        "tool_name": body.tool_name,
        "tool_inputs_and_results": body.tool_inputs_and_results,
        "assigned_bonus": assigned_bonus,
        "created_at": now,
    }
    await db.leads.insert_one(dict(lead))
    lead.pop("_id", None)
    return lead


@api.post("/contact")
async def contact(body: LeadRequest, background: BackgroundTasks):
    lead = await _save_lead(body, event_type="b2b_contact")
    background.add_task(wh.dispatch_event, db, "b2b_contact", lead,
                        {"source_url": body.source_url, "certification_slug": None, "tool_name": None, "tool_inputs_and_results": None, "assigned_bonus": None})
    background.add_task(emailer.send_lead_confirmation, lead, None)
    return {"ok": True}


@api.post("/micro-saas-report")
async def micro_saas_report(body: LeadRequest, background: BackgroundTasks):
    lead = await _save_lead(body, event_type="micro_saas_report")
    background.add_task(wh.dispatch_event, db, "micro_saas_report", lead,
                        {"source_url": body.source_url, "tool_name": body.tool_name, "tool_inputs_and_results": body.tool_inputs_and_results, "assigned_bonus": None})
    background.add_task(emailer.send_lead_confirmation, lead, None)
    return {"ok": True}


@api.post("/newsletter")
async def newsletter(body: NewsletterRequest, background: BackgroundTasks):
    now = datetime.now(timezone.utc).isoformat()
    await db.newsletter.update_one({"email": body.email.lower()}, {"$set": {"email": body.email.lower(), "name": body.name, "created_at": now}}, upsert=True)
    lead = {"name": body.name or "", "email": body.email.lower()}
    background.add_task(wh.dispatch_event, db, "newsletter", lead, {"source_url": body.source_url})
    return {"ok": True}


# ---------- Admin ----------
@api.get("/admin/stats")
async def admin_stats(_: dict = Depends(require_admin)):
    total = await db.leads.count_documents({})
    by_profile = {}
    for p in ["estudiante", "especialista", "gerente_cmo"]:
        by_profile[p] = await db.leads.count_documents({"profile_tier": p})
    by_event = {}
    for e in ["b2b_contact", "certification_unlock", "micro_saas_report", "lead_contact"]:
        by_event[e] = await db.leads.count_documents({"event_type": e})
    tool_conv = {}
    for t in C.TOOLS_META:
        tool_conv[t["name"]] = await db.leads.count_documents({"tool_name": t["name"]})
    wh_total = await db.webhook_logs.count_documents({})
    wh_delivered = await db.webhook_logs.count_documents({"status": "delivered"})
    wh_failed = await db.webhook_logs.count_documents({"status": "failed"})
    newsletter_count = await db.newsletter.count_documents({})
    return {
        "total_leads": total, "by_profile": by_profile, "by_event": by_event,
        "tool_conversions": tool_conv, "newsletter": newsletter_count,
        "webhooks": {"total": wh_total, "delivered": wh_delivered, "failed": wh_failed},
    }


@api.get("/admin/leads")
async def admin_leads(profile: Optional[str] = None, event_type: Optional[str] = None, tool: Optional[str] = None, _: dict = Depends(require_admin)):
    query = {}
    if profile:
        query["profile_tier"] = profile
    if event_type:
        query["event_type"] = event_type
    if tool:
        query["tool_name"] = tool
    items = await db.leads.find(query, {"_id": 0}).to_list(2000)
    items.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    return {"leads": items}


@api.get("/admin/leads/export")
async def export_leads(_: dict = Depends(require_admin)):
    items = await db.leads.find({}, {"_id": 0}).to_list(5000)
    items.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    buf = io.StringIO()
    cols = ["created_at", "name", "email", "phone", "company", "cargo", "profile_tier", "inquiry_type", "event_type", "certification_slug", "tool_name", "assigned_bonus", "message", "source_url"]
    writer = csv.DictWriter(buf, fieldnames=cols, extrasaction="ignore")
    writer.writeheader()
    for it in items:
        writer.writerow({k: it.get(k, "") for k in cols})
    return Response(content=buf.getvalue(), media_type="text/csv", headers={"Content-Disposition": "attachment; filename=leads.csv"})


@api.get("/admin/webhook-logs")
async def admin_webhook_logs(_: dict = Depends(require_admin)):
    items = await db.webhook_logs.find({}, {"_id": 0}).to_list(500)
    items.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    return {"logs": items}


@api.post("/admin/webhook-logs/{log_id}/retry")
async def retry_webhook(log_id: str, _: dict = Depends(require_admin)):
    ok = await wh.retry_log(db, log_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Log no encontrado")
    log = await db.webhook_logs.find_one({"id": log_id}, {"_id": 0})
    return {"ok": True, "log": log}


@api.get("/admin/settings")
async def get_settings(_: dict = Depends(require_admin)):
    s = await db.settings.find_one({"_id": "site_settings"}, {"_id": 0}) or {}
    return {"n8n_webhook_url": s.get("n8n_webhook_url", ""), "n8n_webhook_secret": s.get("n8n_webhook_secret", ""), "resend_enabled": s.get("resend_enabled", True)}


@api.put("/admin/settings")
async def update_settings(body: SettingsUpdate, _: dict = Depends(require_admin)):
    upd = {k: v for k, v in body.model_dump().items() if v is not None}
    upd["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.settings.update_one({"_id": "site_settings"}, {"$set": upd}, upsert=True)
    return {"ok": True}


@api.post("/admin/test-webhook")
async def test_webhook(_: dict = Depends(require_admin)):
    lead = {"name": "Test Lead", "email": "test@ronald-delacruz.pe", "phone": "+51 985 195 999", "company": "Grupo P Latam", "profile_tier": "gerente_cmo", "inquiry_type": "b2b_consulting"}
    log_id = await wh.dispatch_event(db, "test_event", lead, {"source_url": "/admin", "tool_name": "Test Webhook", "assigned_bonus": None})
    log = await db.webhook_logs.find_one({"id": log_id}, {"_id": 0})
    return {"ok": True, "log": log}


# CRUD
@api.post("/admin/articles")
async def upsert_article(body: ArticleUpsert, _: dict = Depends(require_admin)):
    d = body.model_dump(); d["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.articles.update_one({"slug": d["slug"]}, {"$set": d}, upsert=True)
    return {"ok": True}


@api.delete("/admin/articles/{slug}")
async def delete_article(slug: str, _: dict = Depends(require_admin)):
    await db.articles.delete_one({"slug": slug})
    return {"ok": True}


@api.post("/admin/videos")
async def upsert_video(body: VideoUpsert, _: dict = Depends(require_admin)):
    d = body.model_dump(); d["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.videos.update_one({"slug": d["slug"]}, {"$set": d}, upsert=True)
    return {"ok": True}


@api.delete("/admin/videos/{slug}")
async def delete_video(slug: str, _: dict = Depends(require_admin)):
    await db.videos.delete_one({"slug": slug})
    return {"ok": True}


@api.post("/admin/faqs")
async def upsert_faq(body: FaqUpsert, _: dict = Depends(require_admin)):
    d = body.model_dump()
    if not d.get("id"):
        d["id"] = f"faq-{uuid.uuid4().hex[:8]}"
    await db.faqs.update_one({"id": d["id"]}, {"$set": d}, upsert=True)
    return {"ok": True}


@api.delete("/admin/faqs/{faq_id}")
async def delete_faq(faq_id: str, _: dict = Depends(require_admin)):
    await db.faqs.delete_one({"id": faq_id})
    return {"ok": True}


@api.get("/admin/certifications")
async def admin_list_certs(_: dict = Depends(require_admin)):
    items = await db.certifications.find({}, {"_id": 0}).to_list(50)
    return {"certifications": items}


@api.put("/admin/certifications/{slug}")
async def update_cert(slug: str, body: CertificationUpdate, _: dict = Depends(require_admin)):
    upd = {k: v for k, v in body.model_dump().items() if v is not None}
    upd["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.certifications.update_one({"slug": slug}, {"$set": upd})
    return {"ok": True}


# ---------- SEO / AEO / GEO ----------
def _base_url(request: Request) -> str:
    return os.environ.get("PUBLIC_SITE_URL", "https://ronald-delacruz.pe").rstrip("/")


async def _build_sitemap(base: str) -> str:
    urls = ["/", "/sobre-mi/", "/certificado-de-google/", "/recursos-gratis/", "/blog/", "/portal-videos/", "/preguntas-frecuentes/", "/contacto/", "/herramientas/"]
    certs = await db.certifications.find({}, {"slug": 1}).to_list(50)
    urls += [f"/recursos-gratis/{c['slug']}/" for c in certs]
    arts = await db.articles.find({}, {"slug": 1}).to_list(500)
    urls += [f"/{a['slug']}/" for a in arts]
    vids = await db.videos.find({}, {"slug": 1}).to_list(200)
    urls += [f"/videos/{v['slug']}/" for v in vids]
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    body = "".join(f"<url><loc>{base}{u}</loc><lastmod>{today}</lastmod></url>" for u in urls)
    return f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{body}</urlset>'


ROBOTS = """User-agent: *
Allow: /

User-agent: Googlebot
Allow: /
User-agent: Bingbot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Google-Extended
Allow: /

Sitemap: {base}/sitemap.xml
"""


async def _build_llms(base: str, full: bool) -> str:
    s = C.SITE
    lines = [f"# {s['name']}", "", f"> {s['title']}. {s['bio_short']}", "",
             "## Contacto", f"- Email: {s['email']}", f"- Teléfono/WhatsApp: {s['phone']}", f"- Empresa: {s['role']} ({s['company_url']})", "",
             "## Credenciales C-Level y Académicas",
             "- COO & VP de Medios en Grupo P Latam; socio en Performance, Index y sPider.",
             "- Magíster (c) en Publicidad (USMP); Especialización en Business Analytics (University of Cambridge).",
             "- Catedrático en ESAN Graduate School of Business y Universidad de Lima.",
             "- Speaker internacional (Meta Performance Marketing Summit, Affiliate World Europe).", "",
             "## Especializaciones"]
    for sp in C.SPECIALIZATIONS:
        lines.append(f"- {sp['title']}: {sp['description']}")
    lines += ["", "## Artículos"]
    arts = await db.articles.find({}, {"_id": 0, "content_html": 0}).to_list(500)
    for a in arts:
        lines.append(f"- [{a['title']}]({base}/{a['slug']}/) — {a.get('tldr') or a.get('excerpt','')}")
    lines += ["", "## Guías de Certificación de Google"]
    certs = await db.certifications.find({}, {"_id": 0}).to_list(50)
    for c in certs:
        lines.append(f"- [{c['title']}]({base}/recursos-gratis/{c['slug']}/) — {c.get('tldr','')}")
    if full:
        lines += ["", "## Preguntas Frecuentes"]
        faqs = await db.faqs.find({}, {"_id": 0}).to_list(200)
        faqs.sort(key=lambda x: x.get("order", 0))
        for f in faqs:
            lines.append(f"### {f['question']}")
            lines.append(f"{f['answer']}")
            lines.append("")
    return "\n".join(lines)


@api.get("/seo/sitemap.xml")
async def api_sitemap(request: Request):
    return Response(content=await _build_sitemap(_base_url(request)), media_type="application/xml")


@api.get("/seo/robots.txt")
async def api_robots(request: Request):
    return PlainTextResponse(ROBOTS.format(base=_base_url(request)))


@api.get("/seo/llms.txt")
async def api_llms(request: Request):
    return PlainTextResponse(await _build_llms(_base_url(request), full=False))


@api.get("/seo/llms-full.txt")
async def api_llms_full(request: Request):
    return PlainTextResponse(await _build_llms(_base_url(request), full=True))


# Root-level SEO routes (served if ingress routes them; api/seo/* is the reachable mirror)
@app.get("/sitemap.xml")
async def root_sitemap(request: Request):
    return Response(content=await _build_sitemap(_base_url(request)), media_type="application/xml")


@app.get("/robots.txt")
async def root_robots(request: Request):
    return PlainTextResponse(ROBOTS.format(base=_base_url(request)))


@app.get("/llms.txt")
async def root_llms(request: Request):
    return PlainTextResponse(await _build_llms(_base_url(request), full=False))


@app.get("/llms-full.txt")
async def root_llms_full(request: Request):
    return PlainTextResponse(await _build_llms(_base_url(request), full=True))


@api.get("/")
async def api_root():
    return {"message": "Ronald De la Cruz API", "status": "ok"}


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup():
    admin_email = os.environ["ADMIN_EMAIL"].lower()
    admin_password = os.environ["ADMIN_PASSWORD"]
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        await db.users.insert_one({
            "id": str(uuid.uuid4()), "email": admin_email, "password_hash": auth.hash_password(admin_password),
            "name": "Ronald De la Cruz", "role": "admin", "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info("Admin user seeded")
    elif not auth.verify_password(admin_password, existing.get("password_hash", "")):
        await db.users.update_one({"email": admin_email}, {"$set": {"password_hash": auth.hash_password(admin_password)}})
        logger.info("Admin password updated")
    try:
        await seed_content(db)
    except Exception as e:
        logger.error(f"Seed error: {e}")
    # One-time live WordPress ingestion in the background (non-blocking startup)
    settings = await db.settings.find_one({"_id": "site_settings"}) or {}
    if not settings.get("wp_ingested"):
        async def _bg_ingest():
            try:
                await ingest_wordpress(db)
            except Exception as e:
                logger.error(f"WP ingest error: {e}")
        asyncio.create_task(_bg_ingest())
    await db.leads.create_index("created_at")
    await db.webhook_logs.create_index("created_at")


@app.on_event("shutdown")
async def shutdown():
    client.close()
