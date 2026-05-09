from __future__ import annotations

from typing import Annotated, Any, Literal, NotRequired, TypedDict


class ToolTraceEvent(TypedDict, total=False):
    tool_name: str
    success: bool
    latency_ms: float
    detail: NotRequired[str]


class ArchyrState(TypedDict, total=False):
    intent: str
    deal_id: str
    workspace_id: str
    query: str | None
    subgraph: Literal["qa", "ingest", "web"] | None
    evidence: list[dict[str, Any]]
    answer: str
    citations: list[str]
    tool_trace: list[ToolTraceEvent]
    critic_verdict: str | None
    ingest_status: str | None
    web_summary: str | None


def merge_tool_trace(
    left: list[ToolTraceEvent] | None, right: list[ToolTraceEvent] | None
) -> list[ToolTraceEvent]:
    return [*(_merge_trace(left)), *(_merge_trace(right))]


def _merge_trace(x: list[ToolTraceEvent] | None) -> list[ToolTraceEvent]:
    return x if x else []


TraceReducer = Annotated[list[ToolTraceEvent], merge_tool_trace]
