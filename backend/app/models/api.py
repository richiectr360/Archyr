from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field


class InvokeRequest(BaseModel):
    intent: str = "run"
    deal_id: str = Field(default="demo-deal")
    workspace_id: str = Field(default="demo-ws")
    query: str | None = None
    subgraph: Literal["qa", "ingest", "web"] | None = Field(default="qa")


class InvokeResponse(BaseModel):
    answer: str = ""
    citations: list[str] = Field(default_factory=list)
    tool_trace: list[dict] = Field(default_factory=list)
    evidence_preview: list[dict] | None = None


class JobCreateRequest(BaseModel):
    intent: str = "long_run"
    payload: dict = Field(default_factory=dict)


class ReadyResponse(BaseModel):
    ok: bool
    database: bool | None = None

