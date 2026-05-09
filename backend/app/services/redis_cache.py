"""Optional exact-match cache for model_gateway (Redis)."""

from __future__ import annotations

import hashlib
import json
import logging
from typing import TYPE_CHECKING, Any

from app.config import Settings

if TYPE_CHECKING:
    pass

logger = logging.getLogger(__name__)

_cache_client: Any = None


def _connect(settings: Settings) -> Any | None:
    global _cache_client
    if not settings.redis_url:
        return None
    if _cache_client is not None:
        return _cache_client
    try:
        import redis.asyncio as redis

        _cache_client = redis.from_url(
            settings.redis_url,
            encoding="utf-8",
            decode_responses=True,
        )
        return _cache_client
    except Exception as e:  # noqa: BLE001
        logger.warning("redis_connect_failed %s", e)
        return None


def cache_key(system: str, user: str, model: str) -> str:
    h = hashlib.sha256(f"{model}\n{system}\n{user}".encode()).hexdigest()
    return f"archyr:chat:{h}"


async def cache_get(settings: Settings, key: str) -> str | None:
    r = _connect(settings)
    if r is None:
        return None
    try:
        return await r.get(key)
    except Exception as e:  # noqa: BLE001
        logger.debug("redis_get_failed %s", e)
        return None


async def cache_set(settings: Settings, key: str, value: str, ttl_sec: int = 3600) -> None:
    r = _connect(settings)
    if r is None:
        return
    try:
        await r.setex(key, ttl_sec, value)
    except Exception as e:  # noqa: BLE001
        logger.debug("redis_set_failed %s", e)


async def close_redis() -> None:
    global _cache_client
    if _cache_client is not None:
        try:
            await _cache_client.aclose()
        except Exception:  # noqa: BLE001
            pass
        _cache_client = None
