"""Async webhook dispatcher to n8n (Railway) with MongoDB logging + retry."""
import os
import uuid
import logging
from datetime import datetime, timezone

import httpx

logger = logging.getLogger(__name__)


async def _get_webhook_config(db) -> dict:
    settings = await db.settings.find_one({"_id": "site_settings"}) or {}
    url = settings.get("n8n_webhook_url") or os.environ.get("N8N_WEBHOOK_URL", "")
    secret = settings.get("n8n_webhook_secret") or os.environ.get("N8N_WEBHOOK_SECRET", "")
    return {"url": url, "secret": secret}


def build_payload(event_type: str, lead: dict, context: dict) -> dict:
    return {
        "event_id": str(uuid.uuid4()),
        "event_type": event_type,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "lead": {
            "name": lead.get("name"),
            "email": lead.get("email"),
            "phone": lead.get("phone"),
            "company": lead.get("company"),
            "profile_tier": lead.get("profile_tier"),
            "inquiry_type": lead.get("inquiry_type"),
        },
        "context": {
            "source_url": context.get("source_url"),
            "certification_slug": context.get("certification_slug"),
            "tool_name": context.get("tool_name"),
            "tool_inputs_and_results": context.get("tool_inputs_and_results") or {},
            "assigned_bonus": context.get("assigned_bonus"),
        },
    }


async def deliver(db, log_id: str, payload: dict):
    cfg = await _get_webhook_config(db)
    url, secret = cfg["url"], cfg["secret"]
    now = datetime.now(timezone.utc).isoformat()
    if not url:
        await db.webhook_logs.update_one(
            {"id": log_id},
            {"$set": {"status": "failed", "http_code": 0, "response": "N8N_WEBHOOK_URL no configurada", "updated_at": now}},
        )
        logger.warning("Webhook skip: no N8N_WEBHOOK_URL configured")
        return
    try:
        async with httpx.AsyncClient(timeout=20) as client:
            resp = await client.post(url, json=payload, headers={"X-Webhook-Secret": secret, "Content-Type": "application/json"})
        status = "delivered" if 200 <= resp.status_code < 300 else "failed"
        await db.webhook_logs.update_one(
            {"id": log_id},
            {"$set": {"status": status, "http_code": resp.status_code, "response": resp.text[:1000], "updated_at": datetime.now(timezone.utc).isoformat()}},
        )
    except Exception as e:
        await db.webhook_logs.update_one(
            {"id": log_id},
            {"$set": {"status": "failed", "http_code": 0, "response": str(e)[:1000], "updated_at": datetime.now(timezone.utc).isoformat()}},
        )
        logger.error(f"Webhook delivery error: {e}")


async def dispatch_event(db, event_type: str, lead: dict, context: dict):
    """Create a webhook_log (pending) then attempt delivery. Call from BackgroundTasks."""
    payload = build_payload(event_type, lead, context)
    now = datetime.now(timezone.utc).isoformat()
    log_id = str(uuid.uuid4())
    await db.webhook_logs.insert_one({
        "id": log_id,
        "event_id": payload["event_id"],
        "event_type": event_type,
        "payload": payload,
        "status": "pending",
        "http_code": None,
        "response": None,
        "created_at": now,
        "updated_at": now,
    })
    await deliver(db, log_id, payload)
    return log_id


async def retry_log(db, log_id: str):
    log = await db.webhook_logs.find_one({"id": log_id})
    if not log:
        return False
    await deliver(db, log_id, log["payload"])
    return True
