"""In-memory async jobs (202 + poll + optional WebSocket fan-out)."""

from __future__ import annotations

import asyncio
import time
import uuid
from collections import defaultdict
from dataclasses import dataclass, field
from typing import Any, Literal

JobStatus = Literal["queued", "running", "completed", "failed", "cancelled"]


@dataclass
class Job:
    job_id: str
    status: JobStatus = "queued"
    events: list[dict[str, Any]] = field(default_factory=list)
    result: dict[str, Any] | None = None
    error: str | None = None
    task: asyncio.Task | None = None


class JobRegistry:
    def __init__(self) -> None:
        self._jobs: dict[str, Job] = {}
        self._evt_queues: dict[str, list[asyncio.Queue]] = defaultdict(list)

    def create(self) -> Job:
        jid = str(uuid.uuid4())
        self._jobs[jid] = Job(job_id=jid)
        return self._jobs[jid]

    def get(self, job_id: str) -> Job | None:
        return self._jobs.get(job_id)

    def subscribe_events(self, job_id: str) -> asyncio.Queue:
        q: asyncio.Queue = asyncio.Queue()
        self._evt_queues[job_id].append(q)
        return q

    def unsubscribe_events(self, job_id: str, q: asyncio.Queue) -> None:
        lst = self._evt_queues.get(job_id)
        if lst and q in lst:
            lst.remove(q)

    async def broadcast_event(self, job_id: str, event: dict[str, Any]) -> None:
        for q in list(self._evt_queues.get(job_id, [])):
            await q.put(event)

    async def run_demo_graph_job(self, job_id: str, payload: dict[str, Any]) -> None:
        job = self._jobs.get(job_id)
        if not job:
            return
        job.status = "running"

        async def emit(msg: str, **extra: Any) -> None:
            ev = {"t": time.time(), "msg": msg, **extra}
            job.events.append(ev)
            await self.broadcast_event(job_id, ev)

        await emit("started", payload_keys=list(payload.keys()))
        await asyncio.sleep(0.05)
        await emit("step", detail="fan-out specialists (stub)")
        await asyncio.sleep(0.05)
        job.result = {"summary": "demo job finished", "artifact": payload}
        job.status = "completed"
        await emit("done", terminal=True)

    def cancel(self, job_id: str) -> bool:
        j = self._jobs.get(job_id)
        if not j or j.status in ("completed", "failed", "cancelled"):
            return False
        if j.task and not j.task.done():
            j.task.cancel()
        j.status = "cancelled"
        return True
