"""Output guardrails: markup stripping + length bound; enable with ARCHYR_USE_GUARDRAILS=true."""

from __future__ import annotations

import logging
import re

from app.config import Settings

logger = logging.getLogger(__name__)

_SCRIPT = re.compile(r"<script[^>]*>.*?</script>", re.I | re.S)


def sanitize(text: str) -> str:
    t = _SCRIPT.sub("", text)
    if len(t) > 32000:
        return t[:32000] + "\n… [truncated]"
    return t


def validate_output(text: str, settings: Settings) -> str:
    if not settings.archyr_use_guardrails:
        return text
    return sanitize(text)
