from __future__ import annotations

from fastapi import APIRouter

from archyr.tool_plane import list_tools

router = APIRouter(prefix="/api", tags=["tools"])


@router.get("/tools")
async def get_tool_plane_registry() -> list[dict[str, str]]:
    """Tool plane inventory (retrieve / ingest / web / mutating) for architecture docs."""

    return list_tools()
