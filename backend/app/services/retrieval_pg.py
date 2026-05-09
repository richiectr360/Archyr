"""
Supabase-native hybrid retrieval: pgvector + PostgreSQL FTS + RRF-style fusion.

Integration strategy (plan): vectera-style logic without a second vector DB — see README.
"""

from __future__ import annotations

import hashlib
import math
import time
from typing import Any

import asyncpg

from app.config import Settings


def _hash_embedding(text: str, dimensions: int) -> list[float]:
    """Deterministic pseudo-embedding when OpenAI is unavailable (tests/offline)."""
    h = hashlib.sha256(text.encode()).digest()
    out: list[float] = []
    i = 0
    while len(out) < dimensions:
        b = h[i % len(h)]
        out.append((b / 255.0) * 2 - 1)
        i += 1
        if i % len(h) == 0:
            h = hashlib.sha256(h + text.encode()).digest()
    norm = math.sqrt(sum(x * x for x in out)) or 1.0
    return [x / norm for x in out]


def format_vec_lit(vec: list[float]) -> str:
    return "[" + ",".join(f"{x:.8f}" for x in vec) + "]"


async def embed_query_async(query: str, settings: Settings) -> list[float]:
    if not settings.openai_api_key:
        return _hash_embedding(query, settings.embedding_dimensions)
    from openai import AsyncOpenAI

    client = AsyncOpenAI(api_key=settings.openai_api_key)
    resp = await client.embeddings.create(model=settings.embedding_model, input=[query])
    return resp.data[0].embedding


class RetrievalPg:
    def __init__(self, settings: Settings):
        self._settings = settings
        self._pool: asyncpg.Pool | None = None

    async def connect(self) -> None:
        if not self._settings.database_url:
            return
        self._pool = await asyncpg.create_pool(self._settings.database_url, min_size=1, max_size=5)

    async def close(self) -> None:
        if self._pool:
            await self._pool.close()
            self._pool = None

    @property
    def available(self) -> bool:
        return self._pool is not None

    @property
    def pool(self) -> asyncpg.Pool | None:
        return self._pool

    async def search_hybrid(
        self,
        *,
        query: str,
        deal_id: str,
        workspace_id: str,
        fetch_k: int = 8,
    ) -> list[dict[str, Any]]:
        """Vector + lexical parallel top-k fused by reciprocal rank fusion."""
        if not self._pool:
            return []

        q_vec = await embed_query_async(query, self._settings)
        vec_lit = format_vec_lit(q_vec)

        vec_sql = """
            SELECT id::text, content, 1 - (embedding <=> $1::vector) AS score
            FROM chunks
            WHERE deal_id = $2 AND workspace_id = $3
            ORDER BY embedding <=> $1::vector
            LIMIT $4
        """
        fts_sql = """
            SELECT id::text, content, ts_rank_cd(content_tsv, websearch_to_tsquery('english', $1)) AS score
            FROM chunks
            WHERE deal_id = $2 AND workspace_id = $3
              AND content_tsv @@ websearch_to_tsquery('english', $1)
            ORDER BY score DESC
            LIMIT $4
        """

        async with self._pool.acquire() as conn:
            vec_rows = await conn.fetch(vec_sql, vec_lit, deal_id, workspace_id, fetch_k)
            fts_rows = await conn.fetch(fts_sql, query, deal_id, workspace_id, fetch_k)

        scores: dict[str, dict[str, Any]] = {}
        for rank, r in enumerate(vec_rows):
            cid = r["id"]
            scores.setdefault(cid, {"content": r["content"], "rrf": 0.0})
            scores[cid]["rrf"] += 1.0 / (60 + rank + 1)
        for rank, r in enumerate(fts_rows):
            cid = r["id"]
            scores.setdefault(cid, {"content": r["content"], "rrf": 0.0})
            scores[cid]["rrf"] += 1.0 / (60 + rank + 1)

        ranked = sorted(scores.items(), key=lambda x: x[1]["rrf"], reverse=True)[:fetch_k]
        return [{"chunk_id": cid, "content": v["content"], "score": v["rrf"]} for cid, v in ranked]


async def retrieve_for_qa(
    retrieval: RetrievalPg,
    *,
    query: str,
    deal_id: str,
    workspace_id: str,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Returns (evidence_chunks, tool_trace_events)."""
    t0 = time.perf_counter()
    chunks = await retrieval.search_hybrid(
        query=query, deal_id=deal_id, workspace_id=workspace_id
    )
    latency_ms = (time.perf_counter() - t0) * 1000
    trace = [
        {
            "tool_name": "retrieve_hybrid",
            "success": True,
            "latency_ms": latency_ms,
            "detail": f"chunks={len(chunks)}",
        }
    ]
    return chunks, trace
