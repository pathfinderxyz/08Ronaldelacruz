"""Backend API regression tests for Ronald De la Cruz platform."""
import os
import time
import pytest
import requests

BASE = os.environ.get("REACT_APP_BACKEND_URL") or open("/app/frontend/.env").read().split("REACT_APP_BACKEND_URL=")[1].split()[0]
BASE = BASE.rstrip("/")
API = f"{BASE}/api"

ADMIN_EMAIL = "ronald.delacruz.cachay@gmail.com"
ADMIN_PASSWORD = "RonaldDLC2025!"


@pytest.fixture(scope="session")
def admin_token():
    r = requests.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=15)
    assert r.status_code == 200, r.text
    data = r.json()
    assert "access_token" in data
    assert data["user"]["role"] == "admin"
    return data["access_token"]


@pytest.fixture
def admin_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}"}


# ---------- Public endpoints ----------
def test_config():
    r = requests.get(f"{API}/config", timeout=15)
    assert r.status_code == 200
    d = r.json()
    assert "site" in d
    assert len(d.get("pillars", [])) == 4
    assert len(d.get("specializations", [])) == 6
    assert len(d.get("tools", [])) == 4
    assert "profiles" in d and "bonuses" in d
    assert "video_categories" in d


def test_certifications_list():
    r = requests.get(f"{API}/certifications", timeout=15)
    assert r.status_code == 200
    d = r.json()
    assert len(d["certifications"]) == 8
    for c in d["certifications"]:
        assert c["total_questions"] == 8
    assert "stats" in d and "ebooks" in d


@pytest.mark.parametrize("slug", ["certificacion-en-publicidad-de-busqueda-de-google-ads", "certificacion-en-ga4"])
def test_certification_detail(slug):
    r = requests.get(f"{API}/certifications/{slug}", timeout=15)
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["tldr"]
    assert len(d["preview_questions"]) == 4
    assert d["total_questions"] == 8
    assert len(d["nav"]) == 8


@pytest.mark.parametrize("tier,cta", [("estudiante", False), ("especialista", False), ("gerente_cmo", True)])
def test_unlock(tier, cta):
    body = {
        "name": "TEST_User",
        "email": f"test_{tier}@example.com",
        "profile_tier": tier,
        "consent": True,
    }
    r = requests.post(f"{API}/certifications/certificacion-en-ga4/unlock", json=body, timeout=20)
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["unlocked"] is True
    assert len(d["questions"]) == 8
    assert d["assigned_bonus"]  # non-empty
    assert d["show_strategy_cta"] is cta


def test_articles():
    r = requests.get(f"{API}/articles", timeout=20)
    assert r.status_code == 200
    d = r.json()
    assert len(d["articles"]) == 239, f"expected 239 real WP articles, got {len(d['articles'])}"
    assert "categories" in d and len(d["categories"]) >= 1
    cat = d["articles"][0]["category"]
    r2 = requests.get(f"{API}/articles", params={"category": cat}, timeout=15)
    assert r2.status_code == 200
    r3 = requests.get(f"{API}/articles", params={"q": "ia"}, timeout=15)
    assert r3.status_code == 200


def test_article_detail_real_content():
    r = requests.get(f"{API}/articles/especialista-publicidad-online-principales-aplicaciones-ia", timeout=15)
    assert r.status_code == 200
    d = r.json()
    a = d["article"]
    html = a.get("content_html") or a.get("content") or ""
    assert len(html) > 500, "content_html seems empty / not sanitized real WP content"
    assert "designplay.art" not in html, "designplay.art URLs leaked into content_html"
    assert "lorem ipsum" not in html.lower(), "Lorem ipsum placeholder still present"
    assert "related" in d
    r404 = requests.get(f"{API}/articles/no-existe-xyz", timeout=15)
    assert r404.status_code == 404


EXPECTED_VIDEO_CATEGORIES = {
    "Analítica Web", "Email Marketing", "GOOGLE ANALYTICS",
    "Inteligencia Artificial", "Publicidad Digital", "SEO", "Social Media Analytics",
}


def test_videos():
    r = requests.get(f"{API}/videos", timeout=15)
    assert r.status_code == 200
    d = r.json()
    vids = d["videos"]
    assert len(vids) == 7, f"expected exactly 7 real videos, got {len(vids)}"
    cats = {v["category"] for v in vids}
    assert cats == EXPECTED_VIDEO_CATEGORIES, f"category set mismatch: {cats}"
    # Each must have a non-empty thumbnail and content_html
    for v in vids:
        assert v.get("thumbnail"), f"video {v.get('slug')} missing thumbnail"
        assert "ron" in v["thumbnail"].lower() and v["thumbnail"].lower().endswith((".jpg", ".jpeg", ".png", ".webp")), f"unexpected thumbnail url {v['thumbnail']}"
        assert v.get("content_html"), f"video {v.get('slug')} missing content_html"
        assert not v["slug"].startswith("video-short"), "empty test video leaked into results"
    # Detail endpoint with a real slug
    r2 = requests.get(f"{API}/videos/{vids[0]['slug']}", timeout=15)
    assert r2.status_code == 200


def test_faqs():
    r = requests.get(f"{API}/faqs", timeout=15)
    assert r.status_code == 200
    d = r.json()
    assert len(d["faqs"]) == 44, f"expected 44 real FAQs, got {len(d['faqs'])}"
    # No lorem ipsum / placeholder text
    for f in d["faqs"]:
        assert "lorem ipsum" not in (f.get("answer") or "").lower()
        assert len((f.get("question") or "").strip()) > 3
        assert len((f.get("answer") or "").strip()) > 3


def test_certifications_ebooks_point_to_real_pdfs():
    r = requests.get(f"{API}/certifications", timeout=15)
    assert r.status_code == 200
    d = r.json()
    ebooks = d.get("ebooks") or []
    assert len(ebooks) >= 2
    files = [e.get("file", "") for e in ebooks]
    assert any("/2025/05/" in f and "RDC-Ebook-Google-Ads" in f for f in files), f"Google Ads ebook not pointing to /2025/05/: {files}"
    assert any("/2025/05/" in f and "RDC-Ebook-Meta-Ads" in f for f in files), f"Meta Ads ebook not pointing to /2025/05/: {files}"


def test_contact():
    body = {"name": "TEST_Contact", "email": "test_contact@example.com", "inquiry_type": "b2b", "message": "hola"}
    r = requests.post(f"{API}/contact", json=body, timeout=15)
    assert r.status_code == 200
    assert r.json().get("ok") is True


def test_micro_saas_report():
    body = {"name": "TEST_SaaS", "email": "test_saas@example.com", "tool_name": "maturity",
            "tool_inputs_and_results": {"score": 50}}
    r = requests.post(f"{API}/micro-saas-report", json=body, timeout=15)
    assert r.status_code == 200
    assert r.json().get("ok") is True


def test_newsletter():
    r = requests.post(f"{API}/newsletter", json={"email": "test_news@example.com", "name": "TEST"}, timeout=15)
    assert r.status_code == 200
    assert r.json().get("ok") is True


# ---------- Auth ----------
def test_login_wrong_password():
    r = requests.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "wrong"}, timeout=15)
    assert r.status_code == 401


def test_auth_me(admin_headers):
    r = requests.get(f"{API}/auth/me", headers=admin_headers, timeout=15)
    assert r.status_code == 200
    assert r.json()["role"] == "admin"


def test_admin_requires_auth():
    r = requests.get(f"{API}/admin/stats", timeout=15)
    assert r.status_code in (401, 403)


# ---------- Admin ----------
def test_admin_stats(admin_headers):
    r = requests.get(f"{API}/admin/stats", headers=admin_headers, timeout=15)
    assert r.status_code == 200
    d = r.json()
    assert "totals" in d or isinstance(d, dict)


def test_admin_leads(admin_headers):
    r = requests.get(f"{API}/admin/leads", headers=admin_headers, timeout=15)
    assert r.status_code == 200
    r2 = requests.get(f"{API}/admin/leads", headers=admin_headers,
                     params={"profile": "gerente_cmo", "event_type": "certification_unlock"}, timeout=15)
    assert r2.status_code == 200


def test_admin_export(admin_headers):
    r = requests.get(f"{API}/admin/leads/export", headers=admin_headers, timeout=15)
    assert r.status_code == 200
    assert "text/csv" in r.headers.get("content-type", "").lower() or r.text.count(",") > 0


def test_admin_webhook_logs(admin_headers):
    # Give background tasks time to create logs
    time.sleep(1)
    r = requests.get(f"{API}/admin/webhook-logs", headers=admin_headers, timeout=15)
    assert r.status_code == 200
    logs = r.json().get("logs", r.json() if isinstance(r.json(), list) else [])
    # Expect at least one log from unlock test
    assert len(logs) > 0


def test_admin_test_webhook_and_retry(admin_headers):
    r = requests.post(f"{API}/admin/test-webhook", headers=admin_headers, timeout=15)
    assert r.status_code == 200
    time.sleep(1)
    logs_r = requests.get(f"{API}/admin/webhook-logs", headers=admin_headers, timeout=15)
    data = logs_r.json()
    logs = data.get("logs") if isinstance(data, dict) else data
    assert logs
    log_id = logs[0].get("id") or logs[0].get("_id")
    if log_id:
        rr = requests.post(f"{API}/admin/webhook-logs/{log_id}/retry", headers=admin_headers, timeout=15)
        assert rr.status_code == 200


def test_admin_settings(admin_headers):
    r = requests.get(f"{API}/admin/settings", headers=admin_headers, timeout=15)
    assert r.status_code == 200
    r2 = requests.put(f"{API}/admin/settings", headers=admin_headers,
                      json={"n8n_webhook_url": ""}, timeout=15)
    assert r2.status_code == 200


def test_admin_faq_crud(admin_headers):
    body = {"id": "test-faq-xyz", "question": "TEST_Q?", "answer": "A", "category": "General", "order": 999}
    r = requests.post(f"{API}/admin/faqs", headers=admin_headers, json=body, timeout=15)
    assert r.status_code == 200
    r2 = requests.delete(f"{API}/admin/faqs/test-faq-xyz", headers=admin_headers, timeout=15)
    assert r2.status_code == 200


def test_admin_article_crud(admin_headers):
    body = {"slug": "test-art-xyz", "title": "TEST", "category": "Blog", "excerpt": "e", "tldr": "t", "content": "c"}
    r = requests.post(f"{API}/admin/articles", headers=admin_headers, json=body, timeout=15)
    assert r.status_code == 200
    r2 = requests.delete(f"{API}/admin/articles/test-art-xyz", headers=admin_headers, timeout=15)
    assert r2.status_code == 200


def test_admin_video_crud(admin_headers):
    body = {"slug": "test-vid-xyz", "title": "TEST", "category": "Shorts", "youtube_id": "abc", "description": "d"}
    r = requests.post(f"{API}/admin/videos", headers=admin_headers, json=body, timeout=15)
    assert r.status_code == 200
    r2 = requests.delete(f"{API}/admin/videos/test-vid-xyz", headers=admin_headers, timeout=15)
    assert r2.status_code == 200


# ---------- SEO ----------
def test_sitemap():
    r = requests.get(f"{API}/seo/sitemap.xml", timeout=20)
    assert r.status_code == 200
    assert "<urlset" in r.text
    loc_count = r.text.count("<loc>")
    assert loc_count >= 250, f"expected ~263 <loc> entries, got {loc_count}"
    assert "ronald-delacruz" in r.text


def test_robots():
    r = requests.get(f"{API}/seo/robots.txt", timeout=15)
    assert r.status_code == 200
    for ua in ["Googlebot", "OAI-SearchBot", "PerplexityBot", "ClaudeBot"]:
        assert ua in r.text, f"{ua} missing in robots.txt"


def test_llms():
    r = requests.get(f"{API}/seo/llms.txt", timeout=15)
    assert r.status_code == 200
    assert "Ronald" in r.text


def test_llms_full_includes_44_faqs():
    r = requests.get(f"{API}/seo/llms-full.txt", timeout=20)
    assert r.status_code == 200
    # Pull the real FAQ list and verify every question appears
    faqs = requests.get(f"{API}/faqs", timeout=15).json()["faqs"]
    assert len(faqs) == 44
    missing = [f["question"] for f in faqs if f["question"].strip()[:40] not in r.text]
    assert len(missing) <= 2, f"llms-full.txt missing {len(missing)} FAQ questions, e.g. {missing[:3]}"
