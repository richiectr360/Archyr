"""Supabase Storage uploads + signed download URLs (when service role configured)."""

from __future__ import annotations

import hashlib
import logging
from typing import Any

from app.config import Settings

logger = logging.getLogger(__name__)


def sha256_hex(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def storage_available(settings: Settings) -> bool:
    return bool(settings.supabase_url and settings.supabase_service_role_key)


def upload_artifact_bytes(
    settings: Settings,
    *,
    data: bytes,
    object_path: str,
    content_type: str | None = None,
) -> dict[str, Any]:
    """Upload raw blob to `storage_bucket`. Returns path and public/signed URL hints."""

    if not storage_available(settings):
        return {"skipped": True, "reason": "supabase not configured"}

    from supabase import create_client

    client = create_client(settings.supabase_url, settings.supabase_service_role_key)
    opts = {"content-type": content_type or "application/octet-stream"}
    try:
        client.storage.from_(settings.storage_bucket).upload(
            object_path,
            data,
            file_options={**opts, "upsert": "true"},
        )
    except Exception as e:  # noqa: BLE001
        logger.warning("storage_upload_failed %s", e)
        return {"error": str(e), "object_path": object_path}

    signed: str | None = None
    try:
        signed_resp = client.storage.from_(settings.storage_bucket).create_signed_url(
            object_path, 3600
        )
        if isinstance(signed_resp, dict):
            signed = signed_resp.get("signedURL") or signed_resp.get("signed_url")
        else:
            signed = getattr(signed_resp, "signed_url", None) or str(signed_resp)
    except Exception as e:  # noqa: BLE001
        logger.debug("signed_url_failed %s", e)

    return {
        "object_path": object_path,
        "bucket": settings.storage_bucket,
        "signed_url": signed,
        "content_hash": sha256_hex(data),
    }
