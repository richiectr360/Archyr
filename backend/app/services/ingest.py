"""Text/pdf ingest: chunk, embed, upsert into Postgres (Phase 4)."""

from __future__ import annotations

import io
import re
import uuid
from typing import Any

import asyncpg

from app.config import Settings
from app.services.retrieval_pg import embed_query_async, format_vec_lit
from app.services.storage_supabase import sha256_hex, upload_artifact_bytes


def _chunk_text(text: str, max_chars: int = 1200) -> list[str]:
    text = re.sub(r"\s+", " ", text).strip()
    if not text:
        return []
    chunks: list[str] = []
    i = 0
    while i < len(text):
        chunks.append(text[i : i + max_chars])
        i += max_chars
    return chunks


async def extract_bytes_content(data: bytes, filename: str) -> str:
    name = filename.lower()
    if name.endswith(".pdf"):
        from pypdf import PdfReader

        reader = PdfReader(io.BytesIO(data))
        return "\n".join(page.extract_text() or "" for page in reader.pages)
    return data.decode("utf-8", errors="replace")


async def ingest_bytes(
    pool: asyncpg.Pool,
    settings: Settings,
    *,
    data: bytes,
    filename: str,
    deal_id: str,
    workspace_id: str,
) -> dict[str, Any]:
    content = await extract_bytes_content(data, filename)
    chunks = _chunk_text(content)
    if not chunks:
        raise ValueError("empty document")

    artifact_id = uuid.uuid4()
    content_hash = sha256_hex(data)
    object_path = f"{workspace_id}/{deal_id}/{artifact_id}_{filename}"
    mime = "application/pdf" if filename.lower().endswith(".pdf") else "text/plain"
    storage_meta = upload_artifact_bytes(
        settings,
        data=data,
        object_path=object_path,
        content_type=mime,
    )
    storage_ref = (
        storage_meta.get("object_path")
        if not storage_meta.get("skipped") and not storage_meta.get("error")
        else filename
    )
    if storage_meta.get("content_hash"):
        content_hash = storage_meta["content_hash"]

    vec_texts = chunks
    embeddings: list[list[float]] = []
    for i in range(0, len(vec_texts), 16):
        batch = vec_texts[i : i + 16]
        embs = []
        for t in batch:
            embs.append(await embed_query_async(t, settings))
        embeddings.extend(embs)

    async with pool.acquire() as conn:
        await conn.execute(
            """
            INSERT INTO artifacts (id, deal_id, workspace_id, storage_path, mime_type, content_hash)
            VALUES ($1, $2, $3, $4, $5, $6)
            """,
            artifact_id,
            deal_id,
            workspace_id,
            storage_ref,
            mime,
            content_hash,
        )

        for idx, (piece, emb) in enumerate(zip(chunks, embeddings)):
            chunk_id = uuid.uuid4()
            vec_lit = format_vec_lit(emb)
            await conn.execute(
                """
                INSERT INTO chunks (id, artifact_id, deal_id, workspace_id, chunk_index, content, embedding)
                VALUES ($1, $2, $3, $4, $5, $6, $7::vector)
                """,
                chunk_id,
                artifact_id,
                deal_id,
                workspace_id,
                idx,
                piece,
                vec_lit,
            )

    out: dict[str, Any] = {
        "artifact_id": str(artifact_id),
        "chunks_written": len(chunks),
        "deal_id": deal_id,
        "workspace_id": workspace_id,
        "storage": storage_meta,
    }
    return out
