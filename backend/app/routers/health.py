from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse

from app.config import Settings, get_settings
from app.models.api import ReadyResponse
from app.services.retrieval_pg import RetrievalPg

router = APIRouter(tags=["health"])


def compute_ready_status(settings: Settings, retrieval: RetrievalPg) -> tuple[int, dict]:
    """Returns HTTP status code and JSON body for /ready."""

    if not settings.database_url:
        return 200, {"ok": True, "database": None}
    if not retrieval.available:
        return 503, {"ok": False, "database": False}
    return 200, {"ok": True, "database": True}


@router.get("/health")
async def health(settings: Annotated[Settings, Depends(get_settings)]) -> dict:
    return {"status": "ok", "app": settings.app_name}


@router.get("/ready", response_model=None)
async def ready(request: Request) -> ReadyResponse | JSONResponse:
    settings: Settings = request.app.state.settings
    retrieval: RetrievalPg = request.app.state.retrieval
    code, body = compute_ready_status(settings, retrieval)
    if code == 503:
        return JSONResponse(status_code=503, content=body)
    if body["database"] is None:
        return ReadyResponse(ok=True, database=None)
    return ReadyResponse(ok=True, database=True)
