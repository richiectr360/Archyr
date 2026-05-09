from __future__ import annotations

import time

from langgraph.checkpoint.base import BaseCheckpointSaver
from langgraph.checkpoint.memory import MemorySaver
from langgraph.graph import END, START, StateGraph

from archyr.graph.state import ArchyrState


def build_stub_graph(checkpointer: BaseCheckpointSaver | None = None):
    """Minimal LangGraph: single deterministic node (Phase 3 gate — no DB)."""

    async def canned(state: ArchyrState) -> ArchyrState:
        t0 = time.perf_counter()
        latency_ms = (time.perf_counter() - t0) * 1000
        return {
            "answer": (
                "stub: invoke succeeded without Supabase. "
                f"deal={state.get('deal_id')} workspace={state.get('workspace_id')} "
                f"subgraph={state.get('subgraph') or 'qa'}"
            ),
            "citations": [],
            "tool_trace": [
                {
                    "tool_name": "stub_graph",
                    "success": True,
                    "latency_ms": latency_ms,
                    "detail": "deterministic canned node",
                }
            ],
        }

    g = StateGraph(ArchyrState)
    g.add_node("canned", canned)
    g.add_edge(START, "canned")
    g.add_edge("canned", END)
    cp: BaseCheckpointSaver = checkpointer or MemorySaver()
    return g.compile(checkpointer=cp)
