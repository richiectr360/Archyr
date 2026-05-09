# Archyr Intelligence Layer

This is a take-home architecture app for Archyr, an AI-native VC CRM. The primary deliverable is the React app in [`web/`](web/): a living design doc that walks through the six required architecture decisions with diagrams, tradeoff analysis, rejected options, cost envelopes, evaluation strategy, and sources.

The backend, Supabase migration, and evaluation files are included as supporting scaffolding, but they are **not required** to review the architecture narrative.

## Reviewer Quick Start

From this folder:

```bash
cd web
npm install
npm run dev
```

Open:

```text
http://127.0.0.1:5173/
```

The app is intentionally focused on architecture diagrams and decision reasoning, not a live API demo.

## Static Build Preview

To verify the production build locally:

```bash
cd web
npm install
npm run build
npm run preview
```

Vite will print a local preview URL, usually `http://127.0.0.1:4173/`.

## Deploying The App

The simplest deployment is a static Vite deployment from [`web/`](web/).

Vercel:

- Root directory: `web`
- Install command: `npm install`
- Build command: `npm run build`
- Output directory: `dist`

Netlify:

- Base directory: `web`
- Build command: `npm run build`
- Publish directory: `web/dist`

## What The App Covers

The UI maps directly to the six decision areas in the prompt:

1. Agent harness and orchestration
2. Multi-database backend and data layer
3. Memory and self-learning
4. Speed, accuracy, and cost
5. Evaluation and trust
6. What I am skeptical of

The Overview page includes the system-context diagram and a guide showing where each PDF prompt is answered.

## Project Layout

| Path | Purpose |
|------|---------|
| [`web/`](web/) | Primary architecture app: React, Vite, Mermaid diagrams |
| [`backend/`](backend/) | Optional FastAPI + LangGraph scaffolding used to ground the architecture |
| [`supabase/migrations/`](supabase/migrations/) | Optional Supabase/Postgres schema for pgvector + FTS retrieval |
| [`evaluation/`](evaluation/) | Golden eval data and reusable evaluation metric helpers |
| [`docs/`](docs/) | Supporting planning notes |

## Optional Backend

The backend is not needed to review the architecture app. If you want to inspect or run it:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

The Vite dev server proxies `/api`, `/health`, and `/ready` to `http://127.0.0.1:8000`, but the submitted UI does not depend on live backend calls.

## Optional Tests

Backend tests:

```bash
cd backend
ARCHYR_STUB_GRAPH=true pytest tests/ -v
```

Frontend build check:

```bash
cd web
npm install
npm run build
```

## Docker

Docker is optional. From this folder:

```bash
docker compose build
docker compose up
```

Then open:

```text
http://127.0.0.1:8000/
```

The image defaults to `ARCHYR_STUB_GRAPH=true` for a container-friendly demo.

## Data Plane Notes

The proposed data plane uses Supabase Postgres with pgvector and full-text search, plus object storage for raw artifacts. The migration in [`supabase/migrations/001_init_archyr.sql`](supabase/migrations/001_init_archyr.sql) shows the intended schema shape.

## AI Tooling Disclosure

Built with Cursor and AI coding-agent assistance. The tool helped with app scaffolding, React wiring, Mermaid diagram iteration, styling, and verification loops. Human judgment drove the architecture choices, rejected alternatives, skepticism section, tradeoff framing, and final narrative.
