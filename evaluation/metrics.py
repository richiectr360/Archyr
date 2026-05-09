"""Extracted metrics aligned with `industry_grade_evaluation.ipynb` for CI and imports."""

from __future__ import annotations

import json
import math
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any


def load_eval_dataset(path: str | Path) -> list[dict[str, Any]]:
    """Load JSON / JSONL / CSV into row dicts (same contract as the notebook)."""
    path = Path(path)
    suffix = path.suffix.lower()
    if suffix == ".json":
        data = json.loads(path.read_text(encoding="utf-8"))
        if isinstance(data, list):
            rows = data
        else:
            rows = [data]
    elif suffix == ".jsonl":
        rows = []
        for line in path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line:
                rows.append(json.loads(line))
    elif suffix == ".csv":
        import csv

        with path.open(encoding="utf-8", newline="") as f:
            rows = list(csv.DictReader(f))
    else:
        raise ValueError("Supported formats: .json, .jsonl, .csv")

    required = {
        "case_id",
        "query",
        "expected_answer",
        "generated_answer",
        "retrieved_doc_ids",
        "gold_relevant_doc_ids",
        "tool_trace",
    }
    for i, row in enumerate(rows):
        missing = required - set(row.keys())
        if missing:
            raise ValueError(f"Row {i}: missing columns {sorted(missing)}")
    return rows


def _tokenize(text: str) -> list[str]:
    return re.findall(r"\w+", str(text).lower())


def lexical_f1(expected: str, generated: str) -> float:
    exp_tokens = _tokenize(expected)
    gen_tokens = _tokenize(generated)
    if not exp_tokens or not gen_tokens:
        return 0.0

    exp_counts: dict[str, int] = {}
    for t in exp_tokens:
        exp_counts[t] = exp_counts.get(t, 0) + 1

    gen_counts: dict[str, int] = {}
    for t in gen_tokens:
        gen_counts[t] = gen_counts.get(t, 0) + 1

    overlap = 0
    for token, c in gen_counts.items():
        overlap += min(c, exp_counts.get(token, 0))

    precision = overlap / len(gen_tokens)
    recall = overlap / len(exp_tokens)
    if precision + recall == 0:
        return 0.0
    return 2 * precision * recall / (precision + recall)


def _cosine(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b, strict=False))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return dot / (na * nb)


def _hash_vec(text: str, dim: int = 256) -> list[float]:
    vec = [0.0] * dim
    for tok in _tokenize(text):
        idx = hash(tok) % dim
        vec[idx] += 1.0
    norm = math.sqrt(sum(x * x for x in vec))
    return [x / norm for x in vec] if norm > 0 else vec


def semantic_similarity(expected: str, generated: str) -> float:
    """Deterministic semantic proxy without heavy deps (notebook may upgrade to ST)."""
    return _cosine(_hash_vec(str(expected)), _hash_vec(str(generated)))


def recall_at_k(retrieved: list[str], relevant: list[str], k: int = 10) -> float:
    rel = set(relevant or [])
    if not rel:
        return 0.0
    topk = set((retrieved or [])[:k])
    return len(topk & rel) / len(rel)


def precision_at_k(retrieved: list[str], relevant: list[str], k: int = 10) -> float:
    topk = (retrieved or [])[:k]
    if not topk:
        return 0.0
    rel = set(relevant or [])
    hits = sum(1 for d in topk if d in rel)
    return hits / len(topk)


def mrr(retrieved: list[str], relevant: list[str]) -> float:
    rel = set(relevant or [])
    for rank, doc_id in enumerate(retrieved or [], start=1):
        if doc_id in rel:
            return 1.0 / rank
    return 0.0


def trajectory_metrics(tool_trace: list[dict[str, Any]]) -> dict[str, float]:
    trace = tool_trace or []
    if not trace:
        return {
            "tool_success_rate": 0.0,
            "loop_rate": 0.0,
            "avg_tool_latency_ms": 0.0,
            "redundant_tool_call_rate": 0.0,
        }
    ok = sum(1 for e in trace if e.get("success", True))
    latencies = [float(e.get("latency_ms", 0) or 0) for e in trace]
    names = [str(e.get("tool_name", "")) for e in trace]
    redundant = sum(1 for i in range(1, len(names)) if names[i] == names[i - 1])
    return {
        "tool_success_rate": ok / len(trace),
        "loop_rate": redundant / max(len(trace) - 1, 1),
        "avg_tool_latency_ms": sum(latencies) / len(latencies),
        "redundant_tool_call_rate": redundant / len(trace),
    }


@dataclass
class JudgeResult:
    faithfulness: float
    completeness: float
    coherence: float
    overall_score: float
    hallucinations: list[str]
    passed: bool


def llm_judge_score_fallback(query: str, generated: str, sources: str = "") -> JudgeResult:
    """Offline judge when no OpenAI key — mirrors notebook fallback."""
    sim = semantic_similarity(query + " " + sources, generated)
    base = max(1.0, min(5.0, 1.0 + 4.0 * sim))
    faith = min(5.0, base)
    overall = faith
    return JudgeResult(
        faithfulness=faith,
        completeness=min(5.0, base),
        coherence=min(5.0, base),
        overall_score=overall,
        hallucinations=[],
        passed=(overall >= 4.0 and faith >= 4.0),
    )
