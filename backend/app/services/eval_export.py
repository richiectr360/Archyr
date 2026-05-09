"""Export eval rows compatible with evaluation/industry_grade_evaluation.ipynb."""

from __future__ import annotations

import json
import time
from pathlib import Path
from typing import Any

from app.services.graph_runner import GraphRunner


async def run_eval_batch(
    *,
    golden_path: Path,
    out_dir: Path,
    runner: GraphRunner,
) -> Path:
    out_dir.mkdir(parents=True, exist_ok=True)
    ts = time.strftime("%Y%m%d_%H%M%S")
    out_path = out_dir / f"eval_run_{ts}.jsonl"

    rows_out: list[dict[str, Any]] = []
    lines = golden_path.read_text(encoding="utf-8").strip().splitlines()
    for line in lines:
        if not line.strip():
            continue
        case = json.loads(line)
        query = case.get("query") or ""
        deal_id = case.get("deal_id") or "demo-deal"
        workspace_id = case.get("workspace_id") or "demo-ws"
        invoke_payload = {
            "intent": "eval",
            "deal_id": deal_id,
            "workspace_id": workspace_id,
            "query": query,
            "subgraph": "qa",
        }
        result = await runner.invoke(invoke_payload)
        row = {
            "case_id": case.get("case_id"),
            "query": query,
            "expected_answer": case.get("expected_answer"),
            "generated_answer": result.get("answer"),
            "retrieved_doc_ids": [c for c in (result.get("citations") or []) if c],
            "gold_relevant_doc_ids": case.get("gold_relevant_doc_ids") or [],
            "tool_trace": result.get("tool_trace") or [],
        }
        rows_out.append(row)

    with out_path.open("w", encoding="utf-8") as f:
        for r in rows_out:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")

    return out_path
