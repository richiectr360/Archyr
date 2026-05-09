"""PrivateDealQA subgraph — retrieve + grounded generation."""

from __future__ import annotations

import time
from typing import TYPE_CHECKING, Any

from langgraph.checkpoint.base import BaseCheckpointSaver
from langgraph.checkpoint.memory import MemorySaver
from langgraph.graph import END, START, StateGraph

from archyr.graph.state import ArchyrState

if TYPE_CHECKING:
    pass


def build_private_deal_qa_graph(
    retrieval: Any,
    gateway: Any,
    checkpointer: BaseCheckpointSaver | None = None,
):
    async def retrieve_node(state: ArchyrState) -> ArchyrState:
        from app.services.retrieval_pg import retrieve_for_qa

        q = state.get("query") or ""
        deal = state.get("deal_id") or ""
        ws = state.get("workspace_id") or ""
        chunks, trace = await retrieve_for_qa(
            retrieval,
            query=q,
            deal_id=deal,
            workspace_id=ws,
        )
        return {"evidence": chunks, "tool_trace": trace}

    async def generate_node(state: ArchyrState) -> ArchyrState:
        evidence = state.get("evidence") or []
        cites = [str(e.get("chunk_id", "")) for e in evidence if isinstance(e, dict)]
        ctx = "\n\n".join(
            f"[{e.get('chunk_id')}] {e.get('content', '')[:2000]}"
            for e in evidence
            if isinstance(e, dict)
        )
        system = (
            "You are a diligence assistant. Answer using ONLY the provided context. "
            "If context is empty, say you have no retrieved documents."
        )
        user = f"Question: {state.get('query')}\n\nContext:\n{ctx or '(none)'}"
        t0 = time.perf_counter()
        text, meta = await gateway.chat(system, user)
        latency_ms = (time.perf_counter() - t0) * 1000
        trace = [
            *(state.get("tool_trace") or []),
            {
                "tool_name": "model_gateway",
                "success": True,
                "latency_ms": latency_ms,
                "detail": meta.get("tier"),
            },
        ]
        return {
            "answer": text,
            "citations": cites,
            "tool_trace": trace,
        }

    g = StateGraph(ArchyrState)
    g.add_node("retrieve", retrieve_node)
    g.add_node("generate", generate_node)
    g.add_edge(START, "retrieve")
    g.add_edge("retrieve", "generate")
    g.add_edge("generate", END)
    cp: BaseCheckpointSaver = checkpointer or MemorySaver()
    return g.compile(checkpointer=cp)
