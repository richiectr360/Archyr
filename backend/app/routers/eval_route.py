from __future__ import annotations

from pathlib import Path
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException

from app.dependencies import get_runner
from app.services.eval_export import run_eval_batch
from app.services.graph_runner import GraphRunner

router = APIRouter(prefix="/api/eval", tags=["eval"])

ROOT = Path(__file__).resolve().parents[3]


@router.post("/run-batch")
async def run_batch(
    runner: Annotated[GraphRunner, Depends(get_runner)],
):
    golden = ROOT / "evaluation" / "data" / "golden.jsonl"
    if not golden.exists():
        raise HTTPException(status_code=404, detail=f"missing {golden}")
    out_dir = ROOT / "evaluation" / "data"
    path = await run_eval_batch(golden_path=golden, out_dir=out_dir, runner=runner)
    return {"written": str(path)}
