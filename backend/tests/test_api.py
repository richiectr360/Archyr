from __future__ import annotations

from unittest.mock import MagicMock

from app.config import Settings
from app.routers.health import compute_ready_status
from app.services.retrieval_pg import RetrievalPg


def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_ready_without_db(client):
    r = client.get("/ready")
    assert r.status_code == 200
    body = r.json()
    assert body["ok"] is True


def test_compute_ready_503_when_database_required_but_down():
    settings = MagicMock(spec=Settings)
    settings.database_url = "postgresql://localhost/db"
    retrieval = MagicMock(spec=RetrievalPg)
    retrieval.available = False
    code, body = compute_ready_status(settings, retrieval)
    assert code == 503
    assert body["ok"] is False


def test_invoke_stub_graph(client):
    r = client.post(
        "/api/graphs/invoke",
        json={
            "intent": "test",
            "deal_id": "d1",
            "workspace_id": "w1",
            "query": "hello",
            "subgraph": "qa",
        },
    )
    assert r.status_code == 200
    data = r.json()
    assert "stub" in data["answer"].lower()
    assert isinstance(data["tool_trace"], list)


def test_jobs_flow(client):
    r = client.post("/api/jobs", json={"intent": "x", "payload": {"k": 1}})
    assert r.status_code == 202
    jid = r.json()["job_id"]
    r2 = client.get(f"/api/jobs/{jid}")
    assert r2.status_code == 200
    assert r2.json()["job_id"] == jid


def test_graph_stream_sse(client):
    r = client.post(
        "/api/graphs/stream",
        json={
            "intent": "test",
            "deal_id": "d1",
            "workspace_id": "w1",
            "query": "hello",
            "subgraph": "qa",
        },
    )
    assert r.status_code == 200
    assert "text/event-stream" in r.headers.get("content-type", "")


def test_tools_registry(client):
    r = client.get("/api/tools")
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list)
    assert any(t.get("name") == "retrieve_hybrid" for t in data)


def test_graph_stream_get(client):
    r = client.get("/api/graphs/stream?subgraph=qa&deal_id=d1&workspace_id=w1")
    assert r.status_code == 200
    assert "text/event-stream" in r.headers.get("content-type", "")


def test_eval_run_batch_writes_jsonl(client):
    """Golden file lives at repo root evaluation/data/golden.jsonl."""
    r = client.post("/api/eval/run-batch")
    assert r.status_code == 200
    body = r.json()
    assert "written" in body
    from pathlib import Path

    p = Path(body["written"])
    assert p.is_file()
    assert p.read_text(encoding="utf-8").strip()
