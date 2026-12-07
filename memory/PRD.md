# PRD — ronald-delacruz.pe (Executive Media & AI Leader)

## Original Problem Statement
Rebuild & modernize Ronald De la Cruz's WordPress site as a full-stack React + FastAPI + MongoDB platform: keep exact SEO slugs, original visual identity (Hind Siliguri + #339966 green, light theme), dual B2B + Educational positioning, Hub de Certificaciones (8 Google guides) with Smart Lead Engine, a Micro-SaaS suite of 4 tools, blog with root-level article slugs, video portal, 34 FAQs, contact, admin panel, n8n (Railway) webhooks, Resend email, and SEO/AEO/GEO (sitemap, robots, llms.txt, JSON-LD).

## Architecture
- Backend: FastAPI (`server.py`), auth (`auth.py`, Bearer JWT), webhook dispatcher (`webhook_dispatcher.py`), emailer (`emailer.py`, Emergent/Resend), seed (`seed.py`) + content dataset (`data/content.py`). MongoDB collections: users, settings, pillars, specializations, certifications, videos, articles, faqs, leads, webhook_logs, newsletter.
- Frontend: React + Tailwind + shadcn + framer-motion + recharts. Reusable `SEOHead`, `Layout`, `MicroSaasSuite`, `SmartLeadModal`, `AuthorCard`.
- Seed auto-ingests uploaded `/app/backend/data/{pages,posts,media}.json` when present (sanitizes designplay.art→ronald-delacruz.pe, strips Lorem ipsum); otherwise uses curated content.

## User Personas
- B2B: gerentes/CMOs/empresas buscando consultoría y auditoría de medios.
- Educativo: estudiantes, especialistas y media buyers buscando certificaciones y recursos.
- Admin: Ronald (gestión de leads, contenido y webhooks).

## Core Requirements (static)
- Exact slugs preserved; articles render at root `/:slug`.
- Hind Siliguri headings, #339966 accents, light corporate theme.
- 4 pillars, 6 specializations, 8 certifications, 34 FAQs, 7 video categories.
- Smart Lead Engine (3 profiles, bonuses, timed simulator), 4 Micro-SaaS tools.
- n8n webhook dispatch + logs + retry; SEO/AEO/GEO endpoints.

## Implemented (2026-10-15)
- ✅ Full public site + Smart Lead Engine + Micro-SaaS suite + Admin + webhooks + SEO/AEO/GEO (iteration 1, tested 30/30).
- ✅ LIVE WordPress ingestion (iteration 2-3): `seed.py` paginates the WP REST API and imports 100% real data:
  - 239 blog posts (full sanitized content_html: designplay.art→pe, Kadence popups/SVGs removed, galleries kept), with real categories, tags, featured images, dates.
  - 7 real videos mapped to official `ron*.jpg` posters + exact categories + real MP4 sources from the media library (playable HTML5 `<video>`).
  - 44 real FAQs parsed from WP page 2924.
- ✅ Real ebook PDFs (/2025/05/) wired in the Cert Hub.
- ✅ Branded "Descargar Diagnóstico Ejecutivo en PDF" (jsPDF) in all 4 Micro-SaaS tools.
- ✅ Blog pagination (12/page) + search + category filter over 239 posts.
- ✅ sitemap.xml (263 URLs) + llms-full.txt (44 FAQs) reflect 100% of content.
- ✅ Tested end-to-end: iteration 3 — backend 100%, frontend 100%, no issues.

## Backlog / Remaining
- P1: Ingest real WordPress JSON exports (drop into /app/backend/data/ and re-run seed) for 100% original articles/media/34-FAQ verbatim text.
- P1: Configure real N8N_WEBHOOK_URL + secret from Admin to enable live delivery (currently logs as failed until set).
- P2: Admin editing of certification question bank UI (endpoint exists).
- P2: Image gallery carousel inside articles; real ebook PDFs when provided.
- P2: Root-domain serving of sitemap/robots/llms via ingress rewrite (currently reachable at /api/seo/*).

## Next Tasks
- Provide n8n URL + WordPress JSONs to go fully live with real data and webhooks.
