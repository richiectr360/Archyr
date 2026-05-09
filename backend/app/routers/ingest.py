from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile

from app.dependencies import get_audit
from app.services.audit import AuditLog
from app.services.ingest import ingest_bytes

router = APIRouter(prefix="/api", tags=["ingest"])


@router.post("/ingest")
async def ingest_file(
    request: Request,
    file: Annotated[UploadFile, File()],
    audit: Annotated[AuditLog, Depends(get_audit)],
    deal_id: Annotated[str, Form()] = "demo-deal",
    workspace_id: Annotated[str, Form()] = "demo-ws",
):
    retrieval = request.app.state.retrieval
    settings = request.app.state.settings
    if not retrieval.available:
        raise HTTPException(status_code=503, detail="database not configured")
    data = await file.read()
    audit.record(
        tool_name="ingest_upload",
        actor="api",
        payload={"filename": file.filename, "deal_id": deal_id, "bytes": len(data)},
    )
    pool = retrieval.pool
    if pool is None:
        raise HTTPException(status_code=503, detail="database pool missing")
    try:
        result = await ingest_bytes(
            pool,
            settings,
            data=data,
            filename=file.filename or "upload.bin",
            deal_id=deal_id,
            workspace_id=workspace_id,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    return result
