"""WebSocket: /api/jobs/{job_id}/events (plan Phase 6 optional)."""

from __future__ import annotations

import asyncio
import time

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

router = APIRouter(prefix="/api/jobs", tags=["jobs"])


@router.websocket("/{job_id}/events")
async def job_event_stream(websocket: WebSocket, job_id: str) -> None:
    jobs = websocket.app.state.jobs
    job = jobs.get(job_id)
    await websocket.accept()
    if not job:
        await websocket.send_json({"error": "unknown job", "job_id": job_id})
        await websocket.close(code=4404)
        return

    for ev in job.events:
        await websocket.send_json(ev)

    if job.status in ("completed", "failed", "cancelled"):
        await websocket.send_json({"terminal": True, "status": job.status, "t": time.time()})
        await websocket.close()
        return

    q = jobs.subscribe_events(job_id)
    try:
        while job.status not in ("completed", "failed", "cancelled"):
            try:
                msg = await asyncio.wait_for(q.get(), timeout=120.0)
            except asyncio.TimeoutError:
                await websocket.send_json({"t": time.time(), "msg": "heartbeat"})
                continue
            await websocket.send_json(msg)
            if msg.get("terminal"):
                break
        await websocket.send_json({"terminal": True, "status": job.status, "t": time.time()})
    except WebSocketDisconnect:
        pass
    finally:
        jobs.unsubscribe_events(job_id, q)
