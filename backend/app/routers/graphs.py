from __future__ import annotations

import json
from typing import Annotated, Literal, cast

from fastapi import APIRouter, Depends, Query, Request
from fastapi.responses import StreamingResponse

from app.dependencies import get_audit, get_runner
from app.models.api import InvokeRequest, InvokeResponse
from app.services.audit import AuditLog
from app.services.graph_runner import GraphRunner
from app.services.guardrails_service import validate_output

router = APIRouter(prefix="/api/graphs", tags=["graphs"])


@router.post("/invoke", response_model=InvokeResponse)
async def invoke_graph(
    request: Request,
    body: InvokeRequest,
    runner: Annotated[GraphRunner, Depends(get_runner)],
    audit: Annotated[AuditLog, Depends(get_audit)],
) -> InvokeResponse:
    audit.record(
        tool_name="graph_invoke",
        actor="api",
        payload=body.model_dump(),
    )
    raw = await runner.invoke(body.model_dump())
    raw["answer"] = validate_output(raw.get("answer") or "", request.app.state.settings)
    return InvokeResponse(**raw)


async def _sse_gen(payload: dict):
    yield f"data: {json.dumps({'step': 'start', 'subgraph': payload.get('subgraph')})}\n\n"
    yield f"data: {json.dumps({'step': 'working'})}\n\n"
    yield f"data: {json.dumps({'step': 'done'})}\n\n"


def _coerce_subgraph(subgraph: str) -> Literal["qa", "ingest", "web"]:
    if subgraph in ("qa", "ingest", "web"):
        return cast(Literal["qa", "ingest", "web"], subgraph)
    return "qa"


def _invoke_payload_from_parts(
    *,
    intent: str,
    deal_id: str,
    workspace_id: str,
    query: str | None,
    subgraph: str,
) -> dict:
    body = InvokeRequest(
        intent=intent,
        deal_id=deal_id,
        workspace_id=workspace_id,
        query=query,
        subgraph=_coerce_subgraph(subgraph),
    )
    return body.model_dump()


@router.get("/stream")
async def stream_graph_get(
    intent: Annotated[str, Query()] = "run",
    deal_id: Annotated[str, Query()] = "demo-deal",
    workspace_id: Annotated[str, Query()] = "demo-ws",
    query: Annotated[str | None, Query()] = None,
    subgraph: Annotated[str, Query()] = "qa",
):
    """SSE — same inputs as invoke via query string (plan: GET or POST)."""

    payload = _invoke_payload_from_parts(
        intent=intent,
        deal_id=deal_id,
        workspace_id=workspace_id,
        query=query,
        subgraph=subgraph,
    )
    return StreamingResponse(_sse_gen(payload), media_type="text/event-stream")


@router.post("/stream")
async def stream_graph_post(body: InvokeRequest):
    """SSE skeleton — streams synthetic steps (Phase 6 optional)."""

    return StreamingResponse(
        _sse_gen(body.model_dump()),
        media_type="text/event-stream",
    )
