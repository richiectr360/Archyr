from __future__ import annotations

from pathlib import Path

from evaluation.metrics import lexical_f1, load_eval_dataset, recall_at_k


def test_metrics_lexical_and_recall():
    assert lexical_f1("hello world", "hello world") > 0.9
    assert recall_at_k(["b", "a"], ["b"], k=2) == 1.0
    assert recall_at_k(["a", "c"], ["b"], k=2) == 0.0


def test_load_eval_contract_jsonl():
    path = Path(__file__).resolve().parent / "fixtures" / "eval_contract_row.jsonl"
    rows = load_eval_dataset(path)
    assert len(rows) == 1
    assert rows[0]["case_id"] == "fixture-1"
