from __future__ import annotations

from typing import Annotated

from fastapi import Depends, HTTPException, Request, Security
from fastapi.security import APIKeyHeader, HTTPAuthorizationCredentials, HTTPBearer

from app.config import Settings, get_settings
from app.services.audit import AuditLog
from app.services.graph_runner import GraphRunner
from app.services.jobs import JobRegistry
from app.services.model_gateway import ModelGateway
from app.services.retrieval_pg import RetrievalPg

API_KEY_HEADER = APIKeyHeader(name="X-API-Key", auto_error=False)
BEARER = HTTPBearer(auto_error=False)


async def optional_api_key_auth(
    request: Request,
    settings: Annotated[Settings, Depends(get_settings)],
    bearer: Annotated[HTTPAuthorizationCredentials | None, Depends(BEARER)],
    key: str | None = Security(API_KEY_HEADER),
) -> None:
    if not settings.archyr_require_auth:
        return
    if request.url.path in ("/health", "/ready", "/docs", "/openapi.json", "/redoc"):
        return
    expected = settings.archyr_api_key
    if not expected:
        raise HTTPException(status_code=500, detail="ARCHYR_API_KEY not configured")
    token = bearer.credentials.strip() if bearer and bearer.credentials else None
    provided = (key.strip() if key else None) or token
    if provided != expected:
        raise HTTPException(status_code=401, detail="invalid API key or bearer token")


def get_runner(request: Request) -> GraphRunner:
    return request.app.state.graph_runner


def get_jobs(request: Request) -> JobRegistry:
    return request.app.state.jobs


def get_audit(request: Request) -> AuditLog:
    return request.app.state.audit


def get_retrieval(request: Request) -> RetrievalPg:
    return request.app.state.retrieval


def get_gateway(request: Request) -> ModelGateway:
    return request.app.state.gateway
