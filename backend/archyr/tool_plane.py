"""Tool plane registry — MCP-shaped documentation of callable tools (plan: ToolPlane).

Routes and LangGraph nodes wire to implementations in `app.services` / `archyr.tools`;
this module is the single inventory for reviewers.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Literal


ToolKind = Literal["retrieve", "ingest", "web", "mutating"]


@dataclass(frozen=True)
class RegisteredTool:
    name: str
    kind: ToolKind
    description: str
    implementation: str


TOOLS: tuple[RegisteredTool, ...] = (
    RegisteredTool(
        name="retrieve_hybrid",
        kind="retrieve",
        description="Dense pgvector + lexical FTS + RRF fusion via RetrievalPg.search_hybrid.",
        implementation="app.services.retrieval_pg",
    ),
    RegisteredTool(
        name="ingest_upload",
        kind="ingest",
        description="Multipart upload → chunk → embed → chunks table (PDF/text).",
        implementation="app.services.ingest",
    ),
    RegisteredTool(
        name="web_research_stub",
        kind="web",
        description="WebSearchPort stub / optional Tavily when TAVILY_API_KEY set.",
        implementation="archyr.tools.web_search",
    ),
    RegisteredTool(
        name="model_gateway",
        kind="retrieve",
        description="Tiered LLM chat with optional circuit breaker and Langfuse hook.",
        implementation="app.services.model_gateway",
    ),
    RegisteredTool(
        name="graph_invoke",
        kind="mutating",
        description="Audit-logged POST /api/graphs/invoke entry.",
        implementation="app.routers.graphs",
    ),
    RegisteredTool(
        name="redis_exact_cache",
        kind="retrieve",
        description="Optional exact-match cache for chat completions (REDIS_URL).",
        implementation="app.services.redis_cache",
    ),
    RegisteredTool(
        name="litellm_gateway",
        kind="retrieve",
        description="Optional LiteLLM routing when ARCHYR_USE_LITELLM=true.",
        implementation="app.services.model_gateway",
    ),
    RegisteredTool(
        name="langsmith_trace",
        kind="retrieve",
        description="LangSmith / LangChain tracing via LANGCHAIN_API_KEY + LANGCHAIN_TRACING_V2.",
        implementation="app.config.apply_langsmith_env",
    ),
    RegisteredTool(
        name="output_guardrails",
        kind="mutating",
        description="Optional output sanitization when ARCHYR_USE_GUARDRAILS=true.",
        implementation="app.services.guardrails_service",
    ),
    RegisteredTool(
        name="supabase_storage_upload",
        kind="ingest",
        description="Raw blob upload to Supabase Storage + signed URL when keys configured.",
        implementation="app.services.storage_supabase",
    ),
    RegisteredTool(
        name="postgres_checkpoint",
        kind="retrieve",
        description="LangGraph AsyncPostgresSaver when ARCHYR_POSTGRES_CHECKPOINTS=true.",
        implementation="langgraph.checkpoint.postgres.aio",
    ),
    RegisteredTool(
        name="job_events_ws",
        kind="mutating",
        description="WebSocket /api/jobs/{id}/events for live job fan-out.",
        implementation="app.routers.jobs_ws",
    ),
)


def list_tools() -> list[dict[str, str]]:
    """Serializable registry for OpenAPI / README snippets."""

    return [
        {
            "name": t.name,
            "kind": t.kind,
            "description": t.description,
            "implementation": t.implementation,
        }
        for t in TOOLS
    ]
