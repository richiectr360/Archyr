from __future__ import annotations

import asyncio
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse

from app.dependencies import get_jobs
from app.models.api import JobCreateRequest
from app.services.jobs import JobRegistry

router = APIRouter(prefix="/api/jobs", tags=["jobs"])


@router.post("")
async def create_job(
    body: JobCreateRequest,
    jobs: Annotated[JobRegistry, Depends(get_jobs)],
):
    job = jobs.create()
    task = asyncio.create_task(jobs.run_demo_graph_job(job.job_id, body.model_dump()))
    job.task = task
    return JSONResponse({"job_id": job.job_id}, status_code=202)


@router.get("/{job_id}")
async def get_job(
    job_id: str,
    jobs: Annotated[JobRegistry, Depends(get_jobs)],
):
    j = jobs.get(job_id)
    if not j:
        raise HTTPException(status_code=404, detail="unknown job")
    return {
        "job_id": j.job_id,
        "status": j.status,
        "events": j.events,
        "result": j.result,
        "error": j.error,
    }


@router.delete("/{job_id}")
async def cancel_job(
    job_id: str,
    jobs: Annotated[JobRegistry, Depends(get_jobs)],
):
    ok = jobs.cancel(job_id)
    if not ok:
        raise HTTPException(status_code=400, detail="cannot cancel")
    return {"cancelled": True}
