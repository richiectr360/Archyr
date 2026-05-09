"""WebSearchPort stub — Tavily optional."""

from __future__ import annotations

from typing import Any

from app.config import Settings


async def web_research_stub(query: str, settings: Settings) -> tuple[str, list[dict[str, Any]]]:
    trace = [
        {
            "tool_name": "web_search_stub",
            "success": True,
            "latency_ms": 0.1,
            "detail": "no TAVILY_API_KEY"
            if not settings.tavily_api_key
            else "tavily_not_wired_in_stub",
        }
    ]
    text = (
        f"[external research stub] Would search for: {query!r}. "
        "Enable TAVILY_API_KEY and wire Tavily in WebResearch subgraph for live results."
    )
    return text, trace
