"""Compile and invoke LangGraph runs behind FastAPI."""

from __future__ import annotations

import uuid
from typing import Any

from langgraph.checkpoint.base import BaseCheckpointSaver

from archyr.graph.qa import build_private_deal_qa_graph
from archyr.graph.stub import build_stub_graph
from archyr.graph.state import ArchyrState
from archyr.tools.web_search import web_research_stub
from app.config import Settings
from app.services.model_gateway import ModelGateway
from app.services.retrieval_pg import RetrievalPg


class GraphRunner:
    def __init__(
        self,
        settings: Settings,
        retrieval: RetrievalPg,
        gateway: ModelGateway,
        checkpointer: BaseCheckpointSaver,
    ):
        self.settings = settings
        self.retrieval = retrieval
        self.gateway = gateway
        self._checkpointer = checkpointer
        self._stub = build_stub_graph(checkpointer)
        self._qa = build_private_deal_qa_graph(retrieval, gateway, checkpointer)

    async def invoke(self, payload: dict[str, Any]) -> dict[str, Any]:
        subgraph = (payload.get("subgraph") or "qa").lower()
        state: ArchyrState = {
            "intent": payload.get("intent") or "run",
            "deal_id": payload.get("deal_id") or "demo-deal",
            "workspace_id": payload.get("workspace_id") or "demo-ws",
            "query": payload.get("query"),
            "subgraph": subgraph if subgraph in ("qa", "ingest", "web") else "qa",
        }

        if self.settings.archyr_stub_graph:
            cfg = {"configurable": {"thread_id": str(uuid.uuid4())}}
            out = await self._stub.ainvoke(state, cfg)
            return self._pack_response(out)

        if subgraph == "web":
            summary, trace = await web_research_stub(state.get("query") or "", self.settings)
            return {
                "answer": summary,
                "citations": [],
                "tool_trace": trace,
                "subgraph": "web",
            }

        if subgraph == "ingest":
            return {
                "answer": "Ingest subgraph is invoked via POST /api/ingest with multipart file.",
                "citations": [],
                "tool_trace": [
                    {"tool_name": "ingest_hint", "success": True, "latency_ms": 0.0}
                ],
                "subgraph": "ingest",
            }

        cfg = {"configurable": {"thread_id": str(uuid.uuid4())}}
        out = await self._qa.ainvoke(state, cfg)
        return self._pack_response(out)

    def _pack_response(self, out: ArchyrState | dict[str, Any]) -> dict[str, Any]:
        return {
            "answer": out.get("answer", ""),
            "citations": out.get("citations") or [],
            "tool_trace": out.get("tool_trace") or [],
            "evidence_preview": (out.get("evidence") or [])[:5],
        }
