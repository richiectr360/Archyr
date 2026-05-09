# Archyr build phases (sequential gates)

Use this as the **schedule of record** for implementing the Archyr stack (Supabase + React + LangGraph + FastAPI). Finish phase **N** and verify its **gate** before starting **N+1**. Avoid merging “UI + Supabase + full LangGraph + eval” in one branch without passing intermediate gates.

```mermaid
flowchart LR
  P1[Phase1_Foundation]
  P2[Phase2_ArchitectureUI]
  P3[Phase3_StubRuntime]
  P4[Phase4_DataPlane]
  P5[Phase5_RealQA]
  P6[Phase6_Hardening]
  P1 --> P2 --> P3 --> P4 --> P5 --> P6
```

| Phase | Goal | Deliverables | Gate (definition of done) |
|-------|------|--------------|---------------------------|
| **1 — Foundation** | Runnables talk to each other | Monorepo layout (`web/`, `backend/` or chosen structure); FastAPI with **`GET /health`** (optional **`/ready`**); Vite **React** shell; **CORS** or **Vite proxy** to FastAPI | Start both processes; browser loads UI; `curl /health` returns **200**. |
| **2 — Architecture UI** | Submission narrative without backend intelligence | **Six sections** route/nav; embed **diagrams A–F** (Mermaid or static assets); **gateway tier table**, **FMA**, Mitra keywords; copy can be static | Reviewer can click through the full story **without** a working LLM or DB. Optional: FastAPI serves **built static** `web/dist` for one-command demo. |
| **3 — Stub runtime** | API + graph wiring proven before real data | FastAPI layout: `main.py`, routers, **`models/`** (Pydantic API schemas), **`services/`** (graph runner, gateway stub), thin routes; **`POST /api/graphs/invoke`** returns **deterministic canned JSON** from a **minimal LangGraph** (single node or router stub); **`MemorySaver`** compile; **`pytest` + TestClient** on health + invoke | Invoke succeeds with **no Supabase**; tests pass in CI/local. |
| **4 — Data plane** | Persistence before “smart” answers | Supabase **migrations**: artifacts, chunks, **`tsvector`**, **pgvector**; Storage upload or signed URL pattern; **one ingest path** (e.g. PDF/text) → chunk → embed → **upsert rows** | Query proves rows exist; optional minimal **vector similarity** query returns chunk ids. |
| **5 — Real QA slice** | Credible intelligence path | **`services/retrieval_pg.py`** (or an adapter—document the integration path in README); **`model_gateway`** calls a real LLM; **PrivateDealQA** subgraph returns answer + **citations** from Phase 4 corpus; optional **`WebSearchPort`** stub | End-to-end: ingest doc → ask question → grounded answer with citation ids. Memo/reviewer stay **UI-only** unless stretch. |
| **6 — Hardening (optional)** | Production-ish extras | **`POST /api/jobs`** + **202** + in-memory/DB job poll; **[`evaluation/industry_grade_evaluation.ipynb`](evaluation/industry_grade_evaluation.ipynb)** export pipeline + small golden set; mutating-tool **audit** log; optional **SSE** streaming; optional **Langfuse/LangSmith**; optional **Guardrails-ai**; optional **circuit breaker** in gateway; optional **PostgresSaver**, **RLS** | Each addition has its own mini-gate (e.g. one eval row exported). Enterprise items (OPA, Keycloak, Vault, Grafana LGTM stack) stay **out of MVP**—document as roadmap. |

**Legacy naming:** old “Phase A” ≈ **1+2**; “Phase B” ≈ **3+4+5**; “Phase C” ≈ **6**.
