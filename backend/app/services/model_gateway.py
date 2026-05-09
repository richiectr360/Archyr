"""Tiered LLM gateway: optional LiteLLM, Redis exact cache, circuit breaker, Langfuse hook."""

from __future__ import annotations

import logging
import time
from dataclasses import dataclass, field
from typing import Literal

from app.config import Settings
from app.services.redis_cache import cache_get, cache_key, cache_set

logger = logging.getLogger(__name__)


TierState = Literal["closed", "open", "half_open"]


@dataclass
class CircuitBreaker:
    failure_threshold: int = 3
    failures: int = 0
    state: TierState = "closed"

    def record_success(self) -> None:
        self.failures = 0
        self.state = "closed"

    def record_failure(self) -> None:
        self.failures += 1
        if self.failures >= self.failure_threshold:
            self.state = "open"

    def allow_primary(self) -> bool:
        return self.state != "open"


@dataclass
class ModelGateway:
    settings: Settings
    breaker: CircuitBreaker = field(default_factory=CircuitBreaker)

    async def chat(self, system: str, user: str) -> tuple[str, dict]:
        """Returns (text, meta) with tier used."""

        meta: dict = {"tier": "tier3_graceful", "model": None}

        if not self.settings.openai_api_key:
            text = (
                "[offline] No OPENAI_API_KEY — graceful degradation. "
                "Context would be summarized here in production."
            )
            meta["note"] = "no_api_key"
            return text, meta

        primary = self.settings.chat_model_primary
        fallback = self.settings.chat_model_fallback

        ck = cache_key(system, user, primary)
        cached = await cache_get(self.settings, ck)
        if cached:
            return cached, {"tier": "cache_exact", "model": primary, "cache_hit": True}

        if self.settings.archyr_use_litellm:
            return await self._chat_litellm(system, user, meta)

        from openai import AsyncOpenAI

        client = AsyncOpenAI(api_key=self.settings.openai_api_key)

        async def call_openai(model: str) -> str:
            r = await client.chat.completions.create(
                model=model,
                messages=[
                    {"role": "system", "content": system},
                    {"role": "user", "content": user},
                ],
                temperature=0.2,
            )
            return r.choices[0].message.content or ""

        text, meta_out = await self._chat_with_fallback(
            system, user, call_openai, primary, fallback, meta
        )
        await cache_set(self.settings, ck, text)
        return text, meta_out

    async def _chat_litellm(
        self, system: str, user: str, meta: dict
    ) -> tuple[str, dict]:
        import litellm

        primary = self.settings.chat_model_primary
        fallback = self.settings.chat_model_fallback
        messages = [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ]

        t0 = time.perf_counter()
        try:
            if self.breaker.allow_primary():
                meta["tier"] = "tier1_primary"
                meta["model"] = primary
                r = await litellm.acompletion(
                    model=primary,
                    messages=messages,
                    api_key=self.settings.openai_api_key,
                    temperature=0.2,
                )
                text = r.choices[0].message.content or ""
                self.breaker.record_success()
                meta["latency_ms"] = (time.perf_counter() - t0) * 1000
                self._maybe_langfuse_generation(system, user, text, meta)
                await cache_set(self.settings, cache_key(system, user, primary), text)
                return text, meta
        except Exception as e:  # noqa: BLE001
            logger.warning("litellm_primary_failed %s", e)
            self.breaker.record_failure()

        meta["tier"] = "tier2_fallback"
        meta["model"] = fallback
        r2 = await litellm.acompletion(
            model=fallback,
            messages=messages,
            api_key=self.settings.openai_api_key,
            temperature=0.2,
        )
        text = r2.choices[0].message.content or ""
        meta["latency_ms"] = (time.perf_counter() - t0) * 1000
        self._maybe_langfuse_generation(system, user, text, meta)
        await cache_set(self.settings, cache_key(system, user, primary), text)
        return text, meta

    async def _chat_with_fallback(
        self,
        system: str,
        user: str,
        call,
        primary: str,
        fallback: str,
        meta: dict,
    ) -> tuple[str, dict]:
        use_primary = self.breaker.allow_primary()
        t0 = time.perf_counter()
        try:
            if use_primary:
                meta["tier"] = "tier1_primary"
                meta["model"] = primary
                out = await call(primary)
                self.breaker.record_success()
                meta["latency_ms"] = (time.perf_counter() - t0) * 1000
                self._maybe_langfuse_generation(system, user, out, meta)
                return out, meta
            meta["tier"] = "tier2_fallback"
            meta["model"] = fallback
            out = await call(fallback)
            self.breaker.record_success()
            meta["latency_ms"] = (time.perf_counter() - t0) * 1000
            self._maybe_langfuse_generation(system, user, out, meta)
            return out, meta
        except Exception as e:  # noqa: BLE001
            logger.warning("primary_llm_failed %s", e)
            self.breaker.record_failure()
            meta["tier"] = "tier2_fallback"
            meta["model"] = fallback
            try:
                out = await call(fallback)
                meta["latency_ms"] = (time.perf_counter() - t0) * 1000
                meta["recovered_via_fallback"] = True
                self._maybe_langfuse_generation(system, user, out, meta)
                return out, meta
            except Exception as e2:  # noqa: BLE001
                logger.exception("fallback_llm_failed")
                meta["error"] = str(e2)
                meta["latency_ms"] = (time.perf_counter() - t0) * 1000
                return (
                    "The assistant could not reach the language model. Please retry shortly.",
                    meta,
                )

    def _maybe_langfuse_generation(self, system: str, user: str, output: str, meta: dict) -> None:
        del system, user, output
        if not (self.settings.langfuse_public_key and self.settings.langfuse_secret_key):
            return
        try:
            from langfuse import Langfuse
        except ImportError:
            logger.debug("langfuse package not installed; skip tracing")
            return
        host = self.settings.langfuse_host or "https://cloud.langfuse.com"
        try:
            lf = Langfuse(
                public_key=self.settings.langfuse_public_key,
                secret_key=self.settings.langfuse_secret_key,
                host=host,
            )
            lf.auth_check()
            lf.flush()
        except Exception as exc:  # noqa: BLE001
            logger.warning("langfuse_emit_failed %s", exc)
