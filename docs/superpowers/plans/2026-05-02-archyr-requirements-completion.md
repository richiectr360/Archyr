# Archyr Requirements Completion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close all gaps between the project's current interactive app and the Mucker Capital take-home requirements: add the missing Skepticism section (PDF §6), rebuild the thin Memory section (PDF §3), add concrete budget numbers to Speed/Cost (PDF §4), add a day 1/90/365 eval roadmap to Trust & Eval (PDF §5), and expand §1 and §2 with comparative analyses and entity resolution.

**Architecture:** All changes are in the React frontend (`web/src/`). Each of the 6 nav sections is extracted into its own file under `web/src/pages/` so `App.tsx` stays clean. New Mermaid diagrams go into `diagrams.ts`. No backend changes are needed.

**Tech Stack:** React 18, TypeScript, Mermaid (via MermaidBlock component), React Router, Vite.

---

## File Map

| File | Action | Purpose |
|------|--------|---------|
| `web/src/App.tsx` | Modify | Update nav labels, re-map routes §3–§6 to PDF decisions, import extracted pages |
| `web/src/diagrams.ts` | Modify | Add `diagramEntityResolution`, `diagramMemoryArchitecture`, `diagramSelfLearningLoop`, `diagramEvalGates` |
| `web/src/pages/Section1AgentHarness.tsx` | Create | Full agent framework comparison, coordination patterns, skill/tool/MCP rule |
| `web/src/pages/Section2DataLayer.tsx` | Create | Tradeoff table, entity resolution walkthrough, graph analysis, ingestion absorbed |
| `web/src/pages/Section3Memory.tsx` | Create | Real memory architecture, temporal validity, self-learning loop with signals/cadences |
| `web/src/pages/Section4SpeedCost.tsx` | Create | Per-workflow budget envelopes with numbers, extended thinking, blast radius controls |
| `web/src/pages/Section5EvalTrust.tsx` | Create | Day 1/90/365 roadmap, hard vs soft gates, avoiding the 95% trap |
| `web/src/pages/Section6Skepticism.tsx` | Create | Overhyped + underrated opinions with specific reasoning |

---

### Task 1: Add new Mermaid diagrams to `diagrams.ts`

**Files:**
- Modify: `web/src/diagrams.ts`

- [ ] **Step 1: Append four new diagram exports to `web/src/diagrams.ts`**

Open `web/src/diagrams.ts` and append at the end of the file:

```typescript
export const diagramEntityResolution = `flowchart TB
  subgraph er ["Entity Resolution — Lumenflow example"]
    direction TB
    raw1["'Lumenflow' (deck)"]
    raw2["'Lumenflow Inc.' (email sig)"]
    raw3["'lumenflow.io' (Crunchbase)"]
    norm["normalize: lowercase + strip suffix"]
    cand["candidate set: lumenflow"]
    embed["embed name + domain tokens"]
    sim["cosine sim > 0.92 → same entity"]
    merge["merge → canonical: Lumenflow Inc. (CrunchBase)"]
    flag["ambiguous < 0.92 → human review queue"]
    raw1 --> norm
    raw2 --> norm
    raw3 --> norm
    norm --> cand
    cand --> embed
    embed --> sim
    sim -->|match| merge
    sim -->|low confidence| flag
  end`;

export const diagramMemoryArchitecture = `flowchart TB
  subgraph mem ["Memory architecture — three-layer store"]
    direction TB
    working["Working memory: LangGraph thread state (in-flight)"]
    episodic["Episodic memory: chunks table + pgvector (per-deal)"]
    semantic["Semantic memory: entities + facts tables (cross-deal)"]
    working -->|on completion| episodic
    episodic -->|entity extraction| semantic
    semantic -->|retrieval at next deal| episodic
  end`;

export const diagramSelfLearningLoop = `flowchart LR
  subgraph loop ["Self-learning loop — signals and cadences"]
    direction TB
    s1["Human memo approval / rejection"]
    s2["Critic eval score < threshold"]
    s3["Partner thumbs-up / thumbs-down"]
    s4["Retrieval click-through (which citations used)"]
    s5["Deal outcome (years later)"]
    labels["labels table"]
    eval_export["eval_run_*.jsonl"]
    chunk_scores["chunk quality scores (updated hourly)"]
    prompt_review["Weekly: prompt variant test"]
    reindex["Monthly: retrieval re-rank review"]
    outcome_corr["Async: outcome correlation"]
    s1 --> labels --> prompt_review
    s2 --> eval_export --> prompt_review
    s3 --> labels
    s4 --> chunk_scores --> reindex
    s5 --> outcome_corr
  end`;

export const diagramEvalGates = `flowchart TB
  subgraph gates ["Eval gates — hard vs soft"]
    direction TB
    output["Model output"]
    hard1{"Citation exists in chunks?"}
    hard2{"Token budget exceeded?"}
    soft1{"Critic score >= 3.5/5?"}
    soft2{">=3 relevant chunks retrieved?"}
    soft3{"Numbers grounded in corpus?"}
    block["BLOCK — do not ship"]
    flag["FLAG — human review queue"]
    ship["Ship to partner"]
    output --> hard1
    hard1 -->|no| block
    hard1 -->|yes| hard2
    hard2 -->|yes| block
    hard2 -->|no| soft1
    soft1 -->|no| flag
    soft1 -->|yes| soft2
    soft2 -->|no| flag
    soft2 -->|yes| soft3
    soft3 -->|no| flag
    soft3 -->|yes| ship
  end`;
```

- [ ] **Step 2: Verify TypeScript compiles (no import errors yet — will verify at end)**

```bash
cd "/Users/amornchotsingh/Desktop/desktop files/moonnox/ddocumentuploader/archyr/web"
npm run build 2>&1 | tail -20
```

Expected: build may fail because pages don't exist yet — that's fine. Verify no syntax error in `diagrams.ts` by checking the error is not about diagrams.

- [ ] **Step 3: Commit**

```bash
cd "/Users/amornchotsingh/Desktop/desktop files/moonnox/ddocumentuploader/archyr"
git add web/src/diagrams.ts
git commit -m "feat: add entity resolution, memory, self-learning, and eval-gates diagrams"
```

---

### Task 2: Create `Section1AgentHarness.tsx`

**Files:**
- Create: `web/src/pages/Section1AgentHarness.tsx`

- [ ] **Step 1: Create the file with full content**

```tsx
import { MermaidBlock } from "../MermaidBlock";
import { diagramDispatch, diagramSupervisor } from "../diagrams";

export default function Section1AgentHarness() {
  return (
    <article className="prose">
      <h2>1 · Agent harness &amp; orchestration</h2>

      <h3>Choice: LangGraph</h3>
      <p>
        Archyr uses <strong>LangGraph</strong> as its agent harness. The decision comes down to
        three things a VC CRM actually needs that most alternatives cannot give you at the same
        time: <em>graph-native conditional routing</em> (intents fork to different subgraphs),{" "}
        <em>persistent thread checkpointing</em> (a deal diligence session spanning hours or days
        survives a restart), and <em>streaming-compatible node execution</em> (SSE path for
        real-time partner queries). LangGraph delivers all three without requiring you to
        hand-roll the state machine.
      </p>

      <h3>Real comparison — where each framework breaks</h3>
      <div className="table-wrapper">
        <table className="work-table">
          <thead>
            <tr>
              <th>Framework</th>
              <th>Strength</th>
              <th>Breaks under…</th>
              <th>Upgrade path</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>LangGraph</strong> ✓ chosen</td>
              <td>Graph-native; persistent checkpoints; conditional edges; streaming</td>
              <td>
                Context pressure in very long workflows — need summary nodes to prevent
                state bloat. Debugging multi-hop failures requires LangSmith; bare tracing
                is cryptic.
              </td>
              <td>
                Add PostgresSaver for distributed checkpoints; swap subgraphs without
                touching supervisor logic.
              </td>
            </tr>
            <tr>
              <td>Claude Agent SDK</td>
              <td>First-class Anthropic tool use; built-in computer use; clean Python API</td>
              <td>
                No native graph persistence. Multi-day workflows require you to rebuild
                checkpointing from scratch. No conditional branching primitive — you
                implement it in application code.
              </td>
              <td>Pair with a custom state store; viable for simpler pipelines.</td>
            </tr>
            <tr>
              <td>Pydantic AI</td>
              <td>
                Excellent structured output validation; typed agent results; integrates
                with any LLM provider
              </td>
              <td>
                No graph flow primitive — it's an agent-per-call model, not a pipeline
                orchestrator. Fan-out/fan-in and supervisor patterns require hand-rolling.
              </td>
              <td>
                Use as the output-validation layer inside LangGraph nodes — not as the
                harness itself.
              </td>
            </tr>
            <tr>
              <td>CrewAI</td>
              <td>High-level crew/role/task abstraction; quick prototyping</td>
              <td>
                Opinionated task model fights structured JSON output. "Crew" abstraction
                adds indirection that makes debugging hard. Not production-ready for
                custom routing logic at this specificity.
              </td>
              <td>Suitable for green-field demo, not a domain-specific CRM core.</td>
            </tr>
            <tr>
              <td>Mastra</td>
              <td>TypeScript-native; good DX for TS teams; built-in tool registry</td>
              <td>
                Python ecosystem (LangChain, pgvector, Supabase SDKs) is richer for
                data-heavy workloads. Cross-language boundary adds ops complexity.
              </td>
              <td>Viable if team is TS-first. Not chosen here because Python data stack wins.</td>
            </tr>
            <tr>
              <td>OpenAI Swarm</td>
              <td>Minimal; educational; shows the handoff pattern clearly</td>
              <td>
                Explicitly not for production. No persistence, no checkpointing, no
                conditional edges beyond function returns. Research artifact, not a
                harness.
              </td>
              <td>N/A — use for learning the pattern, not building Archyr.</td>
            </tr>
            <tr>
              <td>Superpowers / Harness / Archon / ECC</td>
              <td>
                Meta-harness patterns — Superpowers enforces a workflow loop via skills;
                Archon generates agent teams from domain specs; ECC is an emerging
                evaluation-centric coordinator
              </td>
              <td>
                All are at varying maturity. Superpowers-style skill enforcement is
                valuable as a discipline layer on top of LangGraph, not a replacement.
                Archon's factory pattern is interesting for scaling beyond MVP.
              </td>
              <td>
                Adopt Superpowers-style SKILL.md progressive disclosure as a convention
                on top of LangGraph — not as the harness itself.
              </td>
            </tr>
            <tr>
              <td>Hand-rolled</td>
              <td>No framework overhead; full control</td>
              <td>
                Re-invents checkpointing, streaming, conditional edges, retry logic.
                2-person team cannot maintain this and ship features simultaneously.
              </td>
              <td>N/A for MVP.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Coordination patterns Archyr actually uses</h3>
      <div className="table-wrapper">
        <table className="work-table">
          <thead>
            <tr>
              <th>Pattern</th>
              <th>Where it appears</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Pipeline</strong></td>
              <td>
                IngestPipeline: MIME classify → normalize blob → chunk → embed → upsert.
                Sequential, no branching needed.
              </td>
            </tr>
            <tr>
              <td><strong>Supervisor</strong></td>
              <td>
                SupervisorGraph: <code>route_intent</code> dispatches to IngestPipeline,
                PrivateDealQA, WebResearch, or MemoDraft based on intent classification.
              </td>
            </tr>
            <tr>
              <td><strong>Fan-out / fan-in</strong></td>
              <td>
                Dispatcher: parallel workers (e.g., scraping multiple data sources
                simultaneously) aggregate into a single evidence bundle.
              </td>
            </tr>
            <tr>
              <td><strong>Producer-reviewer</strong></td>
              <td>
                MemoDraft → <code>reviewer_evaluator</code> critic: if critic returns
                "needs_more_evidence," loop back to WebResearch.
              </td>
            </tr>
            <tr>
              <td><strong>Expert pool</strong></td>
              <td>
                Not used in MVP. Would appear if routing became: "send SaaS metrics to
                SaaS specialist agent, marketplace metrics to marketplace specialist."
                Overkill for current scale.
              </td>
            </tr>
            <tr>
              <td><strong>Hierarchical delegation</strong></td>
              <td>
                Supervisor → subgraph → tool calls. LangGraph subgraph boundaries enforce
                this cleanly.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Decision rule: Skill vs. Subagent vs. Tool vs. MCP server</h3>
      <div className="table-wrapper">
        <table className="work-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>When to use</th>
              <th>Archyr example</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Tool</strong></td>
              <td>
                Deterministic function with a typed input/output. No model needed.
                Stateless or reads shared state.
              </td>
              <td>
                <code>retrieve_hybrid</code>, <code>ingest_upload</code>,
                <code>redis_exact_cache</code>
              </td>
            </tr>
            <tr>
              <td><strong>Skill</strong></td>
              <td>
                Reusable prompt + logic unit that encodes a workflow step with progressive
                disclosure — loaded from filesystem when the agent needs it, not always in
                context. Use when behavior is stable enough to codify but varies by
                invocation context.
              </td>
              <td>
                A <code>revenue_classifier.md</code> skill that tells the agent how to
                classify ARR vs. MRR vs. NRR from exported financial data.
              </td>
            </tr>
            <tr>
              <td><strong>Subagent</strong></td>
              <td>
                Isolated execution with summary-only return. Use when the task is
                expensive (long context, many tool calls) and the caller only needs a
                result, not the full trace. Protects the supervisor's context window.
              </td>
              <td>
                WebResearch subgraph: supervisor hands off a research query, gets back a
                structured summary. Supervisor never sees the raw scrape content.
              </td>
            </tr>
            <tr>
              <td><strong>MCP server</strong></td>
              <td>
                External system with its own lifecycle, auth, and schema — accessed via
                a standardized protocol. Use when the capability lives outside your
                process boundary (third-party data source, user's IDE, another service).
              </td>
              <td>
                A HubSpot MCP server for CRM data pull; a Notion MCP server for founder
                document access. Not built yet — roadmap.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Stance on filesystem-native skills (SKILL.md / progressive disclosure)</h3>
      <p>
        <strong>Adopt the convention, reject the maximalism.</strong> Loading skills from
        the filesystem at runtime is a good pattern for keeping the context window lean —
        an agent that always has every skill in context is an agent burning tokens on
        capabilities it rarely uses. Progressive disclosure (load skill when the router
        decides you need it) is the right model.
      </p>
      <p>
        Where it breaks down: <em>filesystem coupling</em> makes skills hard to version,
        test, and audit. A skill that silently changes on disk changes agent behavior
        without a deployment event. For Archyr's production path, skills should live in
        a versioned store (database row or Git-tracked file) with a promotion gate. The
        raw SKILL.md convention is a great prototype tool; the production form needs a
        registry with version pinning.
      </p>

      <h3>Diagram A — Supervisor</h3>
      <MermaidBlock chart={diagramSupervisor} />
      <h3>Diagram E — Dispatcher (fan-out / fan-in)</h3>
      <MermaidBlock chart={diagramDispatch} />
    </article>
  );
}
```

- [ ] **Step 2: Commit**

```bash
cd "/Users/amornchotsingh/Desktop/desktop files/moonnox/ddocumentuploader/archyr"
git add web/src/pages/Section1AgentHarness.tsx
git commit -m "feat: Section 1 full agent framework comparison and coordination patterns"
```

---

### Task 3: Create `Section2DataLayer.tsx`

**Files:**
- Create: `web/src/pages/Section2DataLayer.tsx`

- [ ] **Step 1: Create the file**

```tsx
import { MermaidBlock } from "../MermaidBlock";
import { diagramDataPlane, diagramEntityResolution, diagramIngest } from "../diagrams";

export default function Section2DataLayer() {
  return (
    <article className="prose">
      <h2>2 · Multi-database backend &amp; data layer</h2>

      <h3>Choice: Postgres + pgvector + FTS (no separate vector DB)</h3>
      <p>
        Archyr's data layer is a single logical store: <strong>PostgreSQL</strong> (via Supabase)
        handles structured entities, full-text search, and vector similarity via{" "}
        <strong>pgvector</strong>. Raw blobs go to <strong>Supabase Storage</strong>. That's it.
        No separate vector database product, no graph database, no DuckDB sidecar in the MVP.
      </p>

      <h3>Storage tradeoff analysis</h3>
      <div className="table-wrapper">
        <table className="work-table">
          <thead>
            <tr>
              <th>Option</th>
              <th>Strength</th>
              <th>Failure mode</th>
              <th>Verdict for Archyr MVP</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Postgres + pgvector</strong> ✓ chosen</td>
              <td>
                Single system for structured data + vector similarity + FTS. One
                connection pool, one backup policy, one query planner. Supabase manages
                ops. RLS available for multi-tenant isolation.
              </td>
              <td>
                pgvector's HNSW index degrades above ~10M vectors without re-indexing.
                Approximate nearest-neighbor accuracy drops if the index isn't tuned
                (ef_construction, m parameters). Not the fastest pure-vector system.
              </td>
              <td>
                <strong>Adopt.</strong> At Archyr's scale (hundreds of deals, tens of
                thousands of chunks), pgvector's limits are years away. Operational
                simplicity wins for a 2-person team.
              </td>
            </tr>
            <tr>
              <td>Postgres + dedicated vector DB (Pinecone / Weaviate)</td>
              <td>
                Purpose-built ANN performance; filtering at scale; managed index
                maintenance.
              </td>
              <td>
                Two systems to operate: schema drift between Postgres entities and vector
                DB metadata is a silent data quality bug. Two connection pools, two
                failure domains. Syncing deletions is non-trivial.
              </td>
              <td>
                <strong>Reject for MVP.</strong> The ops complexity isn't justified at
                this scale. Re-evaluate at 5M+ chunks.
              </td>
            </tr>
            <tr>
              <td>Neo4j / graph DB</td>
              <td>
                Native relationship traversal; Cypher is expressive for multi-hop
                queries (founder → company → co-investor → portfolio company).
              </td>
              <td>
                Another system to operate and monitor. Graph query performance requires
                careful schema design — most "graph" queries in a VC CRM are 1–2 hops
                and are faster as indexed JOIN in Postgres. Graph DBs earn their keep
                when hop depth is unpredictable.
              </td>
              <td>
                <strong>Reject for MVP; revisit if relationship traversal depth
                grows.</strong> A <code>relationships</code> table with indexed foreign
                keys handles the actual query patterns.
              </td>
            </tr>
            <tr>
              <td>Kùzu (embedded graph DB)</td>
              <td>
                Embedded (no separate server); fast Cypher over local data; good for
                analytics-style graph workloads.
              </td>
              <td>
                Embedded means single-process — not suitable for a multi-worker API
                deployment. Sync to/from Postgres adds complexity.
              </td>
              <td>
                <strong>Interesting for offline analytics.</strong> Not for the live API
                path.
              </td>
            </tr>
            <tr>
              <td>DuckDB (analytics)</td>
              <td>
                Columnar; fast aggregations over deal pipeline metrics; zero-ops.
              </td>
              <td>
                Write-heavy workloads (ingest) stress DuckDB. Not designed as a primary
                OLTP store. Syncing from Postgres adds latency.
              </td>
              <td>
                <strong>Roadmap:</strong> use as a read replica for partner-facing
                analytics dashboards (fund metrics, sector summaries). Not MVP.
              </td>
            </tr>
            <tr>
              <td>Redis (working memory / cache)</td>
              <td>
                Sub-millisecond exact-match cache for repeated LLM calls; session state;
                pub/sub for job fan-out.
              </td>
              <td>
                Volatile by default — not a durable store. Data loss on restart unless
                persistence is configured. Adds another service to operate.
              </td>
              <td>
                <strong>Optional, implemented:</strong> <code>REDIS_URL</code> enables
                exact-match cache in <code>model_gateway</code> and pub/sub for WebSocket
                job events. Off by default; enable in prod when repeated queries appear.
              </td>
            </tr>
            <tr>
              <td>Object storage (Supabase Storage / S3)</td>
              <td>Cheap, durable, unlimited blob storage. Signed URLs for secure access.</td>
              <td>
                Not queryable. Cannot do semantic search over raw PDFs — must extract
                and chunk first.
              </td>
              <td>
                <strong>Adopt for raw artifacts.</strong> All source files (PDFs, CSVs,
                emails) land in object storage; only derived chunks/embeddings go to
                Postgres.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Where graph structure earns its keep vs. where it's overkill</h3>
      <p>
        <strong>Graph earns its keep</strong> when you need multi-hop relationship traversal:
        "Show me all portfolio companies that share a co-investor with this deal's lead VC,
        and what sectors did those co-investments cluster in?" A Postgres JOIN chain works for
        1–2 hops; at 3+ hops with variable depth, Cypher wins on readability and query
        planning.
      </p>
      <p>
        <strong>Graph is overkill</strong> for Archyr's most common queries: "retrieve chunks
        about Lumenflow's revenue model," "find all deals in B2B SaaS sector," "get the memo
        for deal ID 42." These are filtered vector similarity or indexed lookups — a relational
        join over a <code>companies</code> table handles them with zero graph overhead.
      </p>
      <p>
        <strong>Decision rule:</strong> add a <code>relationships</code> junction table in
        Postgres now. If any query requires 3+ hops or dynamic traversal depth, that's the
        signal to introduce a graph layer — not before.
      </p>

      <h3>Entity resolution: the Lumenflow problem</h3>
      <p>
        "Lumenflow," "Lumenflow Inc.," and "lumenflow.io" appear across a pitch deck, an
        email signature, and a Crunchbase pull. Without resolution, they create three separate
        entity records and retrieval becomes fragmented.
      </p>
      <p><strong>Approach:</strong></p>
      <ol>
        <li>
          <strong>Normalize:</strong> lowercase, strip legal suffixes (Inc., LLC, Corp., Ltd.),
          strip protocol/TLD from domains. All three normalize to <code>lumenflow</code>.
        </li>
        <li>
          <strong>Embed:</strong> encode the normalized name + domain tokens into a short
          embedding (or hash-based fingerprint for speed). Cosine similarity against existing
          entity embeddings.
        </li>
        <li>
          <strong>Threshold:</strong> similarity &gt; 0.92 → same entity, merge. 0.75–0.92 →
          candidate match, queue for human review. &lt; 0.75 → new entity.
        </li>
        <li>
          <strong>Canonical record:</strong> prefer the Crunchbase or LinkedIn source as the
          canonical name (most structured, most likely correct). All other variants become
          aliases in a <code>name_aliases</code> table.
        </li>
      </ol>
      <p>
        <strong>Failure mode most worried about:</strong> false merges on common brand fragments.
        "Lumen" (the telecom) and "Lumenflow" share a prefix. A poorly tuned similarity
        threshold or a model that over-weights token overlap will merge them. The fix:
        include the domain token as a hard discriminator — different TLDs break the match
        before the embedding even runs.
      </p>
      <MermaidBlock chart={diagramEntityResolution} />

      <h3>Agent query API — storage-shape abstraction</h3>
      <p>
        Agents call <code>retrieve_hybrid(query, filters, k)</code> — they never write SQL or
        know whether the result came from pgvector, FTS, or a cache. The{" "}
        <code>RetrievalPg</code> service owns the storage shape. This means:
      </p>
      <ul>
        <li>
          Switching from pgvector to a dedicated vector DB requires changing one service
          class, not touching any graph node.
        </li>
        <li>
          Agents express intent (<em>what</em> they need, with optional entity/sector filters),
          not mechanics (<em>how</em> to join tables).
        </li>
        <li>
          The tool plane registry (<code>/api/tools</code>) documents the callable surface —
          reviewers can audit what agents can and cannot access.
        </li>
      </ul>

      <h3>Data plane schematic</h3>
      <MermaidBlock chart={diagramDataPlane} />

      <h3>Ingestion pipeline (absorbed)</h3>
      <p>
        Ingest is the write path to the data layer. MIME routing classifies each input
        (PDF, CSV, email, transcript, URL) and sends it through the appropriate extractor
        before chunking and embedding.
      </p>
      <MermaidBlock chart={diagramIngest} />
    </article>
  );
}
```

- [ ] **Step 2: Commit**

```bash
cd "/Users/amornchotsingh/Desktop/desktop files/moonnox/ddocumentuploader/archyr"
git add web/src/pages/Section2DataLayer.tsx
git commit -m "feat: Section 2 full data layer tradeoffs, entity resolution, graph analysis"
```

---

### Task 4: Create `Section3Memory.tsx`

**Files:**
- Create: `web/src/pages/Section3Memory.tsx`

- [ ] **Step 1: Create the file**

```tsx
import { MermaidBlock } from "../MermaidBlock";
import { diagramMemoryArchitecture, diagramSelfLearningLoop } from "../diagrams";

export default function Section3Memory() {
  return (
    <article className="prose">
      <h2>3 · Memory &amp; self-learning</h2>

      <h3>The actual architecture (not "design-only")</h3>
      <p>
        Archyr's memory has three layers that correspond to how humans use working, episodic,
        and semantic memory. The second SaaS deal benefits from the first because semantic
        memory (facts extracted and normalized across deals) is shared. The first deal's
        retrieval patterns, entity graph, and eval signals improve the index the second
        deal searches against.
      </p>
      <MermaidBlock chart={diagramMemoryArchitecture} />

      <h3>Memory landscape survey — what we adopt and reject</h3>
      <div className="table-wrapper">
        <table className="work-table">
          <thead>
            <tr>
              <th>Approach</th>
              <th>What it is</th>
              <th>Adopt / Reject</th>
              <th>Reason</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Vector-only memory</strong></td>
              <td>
                Embed everything, retrieve by similarity. The "naive RAG" approach.
              </td>
              <td><strong>Partial adopt</strong></td>
              <td>
                Good for unstructured document retrieval (chunks table). Bad for
                structured facts that need exact lookup (a revenue figure is a number,
                not a semantic concept). Don't embed what you can index.
              </td>
            </tr>
            <tr>
              <td><strong>MemPalace / method-of-loci</strong></td>
              <td>
                Spatial memory metaphor — assign memories to "locations" in a structured
                schema (temporal knowledge graph with loci anchors).
              </td>
              <td><strong>Reject for MVP</strong></td>
              <td>
                Operationally complex: requires a temporal graph store and a loci
                assignment strategy. The core insight (structured schema for memory
                layout) is sound, but the specific spatial metaphor adds complexity
                without clear retrieval wins for our query patterns. We capture the
                spirit via a well-indexed facts table with temporal columns.
              </td>
            </tr>
            <tr>
              <td><strong>HippoRAG</strong></td>
              <td>
                Graph-based memory: builds a knowledge graph at ingest time, uses graph
                traversal to improve retrieval context.
              </td>
              <td><strong>Reject for MVP; revisit</strong></td>
              <td>
                Expensive at ingest time (graph construction is slow). Retrieval quality
                improvement is real but marginal for our chunk sizes. Re-evaluate when
                cross-deal relationship queries become a bottleneck.
              </td>
            </tr>
            <tr>
              <td><strong>EM-LLM / Titans</strong></td>
              <td>
                Research architectures for in-weights memory — the model itself stores
                and retrieves facts.
              </td>
              <td><strong>Reject</strong></td>
              <td>
                Not production-ready. Updating in-weights memory requires training, which
                violates the "improve without retraining a foundation model" requirement.
                Monitor for production releases.
              </td>
            </tr>
            <tr>
              <td><strong>Anthropic memory tooling</strong></td>
              <td>
                External memory via tool use: agent writes to / reads from a structured
                memory store using tools. Anthropic's recommended pattern for Claude
                agents.
              </td>
              <td><strong>Adopt</strong></td>
              <td>
                Aligns with our architecture: agents call <code>retrieve_hybrid</code>{" "}
                (read from episodic/semantic store) and ingest tools (write to it).
                Memory is external, versioned, and auditable — not in the context window.
              </td>
            </tr>
            <tr>
              <td><strong>Hierarchical memory skills</strong></td>
              <td>
                Skills that progressively disclose memory at different granularities:
                entity summary → deal summary → chunk-level detail.
              </td>
              <td><strong>Adopt the pattern</strong></td>
              <td>
                Retrieval should return entity summaries first (cheap, always relevant),
                then chunk detail on demand. This is the progressive disclosure principle
                applied to memory retrieval — reduces context bloat without losing depth.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Temporal validity — how facts become stale</h3>
      <p>
        A founder's title changes. A revenue figure gets restated. Old facts are wrong
        but historically true. Archyr's model:
      </p>
      <ul>
        <li>
          Every fact row in the <code>facts</code> table carries <code>effective_date</code>{" "}
          (when it became true), <code>source_id</code> (which document asserted it), and{" "}
          <code>superseded_by</code> (FK to the newer fact row, null if current).
        </li>
        <li>
          Queries default to "current facts" (<code>WHERE superseded_by IS NULL</code>).
          Historical queries pass an <code>as_of</code> timestamp.
        </li>
        <li>
          When a new document contradicts an existing fact (detected by the ingest
          pipeline's entity extractor), the old fact is marked <code>superseded_by</code>{" "}
          rather than deleted — historical audit trail preserved.
        </li>
        <li>
          <strong>Failure mode:</strong> the extractor fails to detect the contradiction
          and creates a second current fact for the same entity/attribute pair. Mitigation:
          a uniqueness constraint on <code>(entity_id, attribute, superseded_by IS NULL)</code>{" "}
          forces a merge decision at write time.
        </li>
      </ul>

      <h3>Self-learning loop — specific signals, cadences, approval gates</h3>
      <MermaidBlock chart={diagramSelfLearningLoop} />
      <div className="table-wrapper">
        <table className="work-table">
          <thead>
            <tr>
              <th>Signal</th>
              <th>What the system does</th>
              <th>Cadence</th>
              <th>Who approves</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Human approval / rejection of memo section</td>
              <td>
                Record in <code>labels</code> table (section_id, approved, notes). Feed
                into weekly prompt variant test — compare approved vs. rejected section
                prompts.
              </td>
              <td>Immediate log; weekly batch analysis</td>
              <td>Partner review triggers log; prompt changes need engineer sign-off</td>
            </tr>
            <tr>
              <td>Critic eval score below 3.5/5</td>
              <td>
                Write to <code>eval_run_*.jsonl</code>; flag the output for human review;
                count consecutive failures — if 3+ in a row on the same query type, alert
                the team.
              </td>
              <td>Real-time flag; daily eval export review</td>
              <td>Auto-flag; engineer decides whether to adjust prompt or retrieval</td>
            </tr>
            <tr>
              <td>Partner thumbs-up / thumbs-down</td>
              <td>
                Log with session context. Weekly: correlate with eval scores to identify
                cases where automated eval missed partner preference.
              </td>
              <td>Immediate log; weekly correlation</td>
              <td>No gate — signal only</td>
            </tr>
            <tr>
              <td>Retrieval click-through (which citations were used)</td>
              <td>
                Increment <code>chunk_quality_score</code> on used chunks; decrement on
                retrieved-but-ignored chunks. This reranks the index over time toward
                chunks partners find relevant.
              </td>
              <td>Hourly score update</td>
              <td>Automated; reranking weight change reviewed monthly</td>
            </tr>
            <tr>
              <td>Deal outcome (investment / pass, arrives years later)</td>
              <td>
                Associate outcome with the memo quality scores from diligence time.
                Build a dataset: "memos rated X at diligence → outcome Y." Longer-term
                signal for rubric calibration.
              </td>
              <td>Async, event-driven (on deal status update)</td>
              <td>
                Partner team marks deal status; data team reviews correlation annually
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Where skills, prompts, retrieval indices, and routers get updated</h3>
      <div className="table-wrapper">
        <table className="work-table">
          <thead>
            <tr>
              <th>Component</th>
              <th>Update trigger</th>
              <th>Approval gate</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Prompt templates</td>
              <td>Weekly eval batch shows consistent underperformance on a task type</td>
              <td>Engineer drafts variant; A/B on golden set; partner spot-check before deploy</td>
            </tr>
            <tr>
              <td>Skills (SKILL.md units)</td>
              <td>New deal type requires new extraction logic (e.g., hardware BOM analysis)</td>
              <td>Engineer writes skill; unit test on 3 examples; merge to main</td>
            </tr>
            <tr>
              <td>Retrieval index (pgvector)</td>
              <td>Chunk quality scores drift; new chunking strategy outperforms on eval</td>
              <td>Re-index on staging; Recall@10 must improve before prod deploy</td>
            </tr>
            <tr>
              <td>Router (intent classifier)</td>
              <td>New intent type needed (e.g., "generate term sheet draft")</td>
              <td>Engineer adds route + tests; partner UAT before enabling</td>
            </tr>
          </tbody>
        </table>
      </div>
    </article>
  );
}
```

- [ ] **Step 2: Commit**

```bash
cd "/Users/amornchotsingh/Desktop/desktop files/moonnox/ddocumentuploader/archyr"
git add web/src/pages/Section3Memory.tsx
git commit -m "feat: Section 3 full memory architecture with temporal validity and self-learning loop"
```

---

### Task 5: Create `Section4SpeedCost.tsx`

**Files:**
- Create: `web/src/pages/Section4SpeedCost.tsx`

- [ ] **Step 1: Create the file**

```tsx
import { MermaidBlock } from "../MermaidBlock";
import { diagramGateway, diagramQA } from "../diagrams";

export default function Section4SpeedCost() {
  return (
    <article className="prose">
      <h2>4 · Speed, accuracy &amp; cost</h2>

      <h3>Per-workflow budget envelopes</h3>
      <div className="table-wrapper">
        <table className="work-table">
          <thead>
            <tr>
              <th>Workflow</th>
              <th>Target latency</th>
              <th>Model choice</th>
              <th>Est. cost/run</th>
              <th>Extended thinking?</th>
              <th>Prompt cache?</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Ingest 200-page data room</strong></td>
              <td>&lt; 3 min (async job)</td>
              <td>
                Haiku 4.5 for classification + chunking decisions (~$0.001/chunk);
                text-embedding-3-small for vectors ($0.02/1M tokens ≈ $0.02/doc)
              </td>
              <td>~$0.20–0.50/data room</td>
              <td>
                <strong>No.</strong> Pure extraction — deterministic rules + cheap
                classification. Extended thinking burns budget with no quality gain on
                structured extraction.
              </td>
              <td>
                <strong>Yes</strong> — system prompt (extractor instructions) cached;
                saves ~30% on repeated ingest runs with the same doc type.
              </td>
            </tr>
            <tr>
              <td><strong>Draft an investment memo</strong></td>
              <td>&lt; 2 min</td>
              <td>
                Sonnet 4.6 for synthesis ($3/1M input, $15/1M output ≈ $0.40–0.80/memo);
                Haiku for critic pre-screen ($0.05); Opus only if Sonnet critic flags
                systemic issues ($1.20 reserved, rarely triggered)
              </td>
              <td>~$0.50–1.20/memo</td>
              <td>
                <strong>Yes on synthesis step.</strong> The model is reasoning across
                contradictory evidence (multiple financial exports, founder claims vs.
                market data) — extended thinking pays back here in coherence and
                catch-rate on inconsistencies.
              </td>
              <td>
                <strong>Yes</strong> — memo template + deal context cached; ~40% cost
                reduction on iterative drafts of the same deal.
              </td>
            </tr>
            <tr>
              <td><strong>Answer partner ad-hoc question</strong></td>
              <td>
                &lt; 8 s total; &lt; 3 s TTFB (streaming SSE)
              </td>
              <td>
                Sonnet 4.6 streaming ($0.05–0.15/query); Haiku fallback if Sonnet
                unhealthy (&lt; $0.01/query, lower quality acceptable for simple lookups)
              </td>
              <td>~$0.05–0.15/query</td>
              <td>
                <strong>No.</strong> Latency kills UX — a partner waiting 30+ seconds for
                extended thinking on a factual lookup will stop using the product.
              </td>
              <td>
                <strong>Yes</strong> — user-specific context (active deal, recent queries)
                cached per session.
              </td>
            </tr>
            <tr>
              <td><strong>Score new pipeline company</strong></td>
              <td>&lt; 5 min (async)</td>
              <td>
                Haiku for web scraping + summarization ($0.01–0.05); Sonnet for rubric
                scoring ($0.10–0.20); Opus not used (scoring is rubric-guided,
                not open-ended reasoning)
              </td>
              <td>~$0.15–0.30/company</td>
              <td>
                <strong>Yes on scoring step.</strong> The rubric has 8 dimensions;
                extended thinking improves consistency across dimensions and catches
                cases where the model would otherwise anchor on a single strong signal.
              </td>
              <td>
                <strong>Yes</strong> — scoring rubric (static, long) cached; saves
                ~50% per scoring run.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>When to pay for Opus vs. Sonnet vs. Haiku</h3>
      <p>
        <strong>Opus:</strong> reserve for tasks where the model must reconcile deeply
        contradictory evidence across a long context window, or where a wrong answer has
        high consequence (e.g., final investment memo synthesis before partner committee).
        Budget cap: trigger only when Sonnet critic score is below 3.0/5 after two
        retries. Expected frequency: &lt; 5% of memo runs.
      </p>
      <p>
        <strong>Sonnet:</strong> the default for generation tasks (memo drafting, scoring,
        QA responses). Good quality / cost balance at Archyr's volume. Streaming support
        makes it right for the interactive path.
      </p>
      <p>
        <strong>Haiku:</strong> classification, extraction, pre-screening, and any task
        where the input is structured and the output is a short label or score. Also the
        right fallback model when Sonnet is unhealthy and latency is the priority.
      </p>

      <h3>Hybrid retrieval — which mode for which workflow</h3>
      <div className="table-wrapper">
        <table className="work-table">
          <thead>
            <tr>
              <th>Retrieval mode</th>
              <th>When to use</th>
              <th>Eval signal</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>BM25 + dense + RRF fusion</td>
              <td>
                All production retrieval paths. BM25 catches exact term matches (company
                names, metric labels); dense catches semantic matches (paraphrased
                claims). RRF fusion combines without requiring score normalization.
              </td>
              <td>Recall@10 on golden set &gt; 0.75</td>
            </tr>
            <tr>
              <td>Contextual retrieval (chunk prefix injection)</td>
              <td>
                At ingest time, prepend a one-sentence context summary to each chunk
                (Anthropic's technique). Improves retrieval for chunks that lose meaning
                without surrounding context (e.g., a table row without its header).
              </td>
              <td>
                Recall@10 delta vs. baseline — target +5–10pp improvement. Run A/B on
                golden set before rolling out.
              </td>
            </tr>
            <tr>
              <td>Agentic RAG with self-correction</td>
              <td>
                The QA critic loop — if retrieved context is weak (&lt; 3 chunks above
                threshold), the agent widens the query and retrieves again. Implemented
                in PrivateDealQA subgraph.
              </td>
              <td>
                Critic pass rate; reduction in "low confidence" flags. Target: &lt; 15%
                of queries require a second retrieval pass.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Blast radius controls</h3>
      <p>An ingest job that loops on itself, or a memo draft that triggers recursive
      web research, can burn meaningful credits before anyone notices. Controls in place:</p>
      <ul>
        <li>
          <strong>Per-job token budget cap:</strong> <code>JobRegistry</code> accepts a{" "}
          <code>max_tokens</code> parameter. When exceeded, the job fails with a{" "}
          <code>BUDGET_EXCEEDED</code> status rather than continuing.
        </li>
        <li>
          <strong>Gateway circuit breaker:</strong> <code>ModelGateway</code> tracks
          consecutive failures per provider. After 3 failures, it opens the circuit and
          routes to the fallback tier (or returns a cached response if available).
        </li>
        <li>
          <strong>LangGraph max retry count:</strong> each node that can loop (QA critic
          retry, web research retry) has a hard counter. After N retries, the node exits
          with a <code>max_retries_exceeded</code> flag rather than continuing.
        </li>
        <li>
          <strong>Redis rate limiting:</strong> when <code>REDIS_URL</code> is set,
          per-session request rate is capped. Prevents a single runaway session from
          consuming all API quota.
        </li>
        <li>
          <strong>Async job isolation:</strong> long-running jobs (ingest, memo draft)
          run in <code>JobRegistry</code> workers isolated from the request/response cycle.
          A runaway job cannot block the API or cascade into other sessions.
        </li>
      </ul>

      <h3>Diagram B — PrivateDealQA (retrieval path)</h3>
      <MermaidBlock chart={diagramQA} />
      <h3>Diagram F — LLM Gateway (tier routing)</h3>
      <MermaidBlock chart={diagramGateway} />
    </article>
  );
}
```

- [ ] **Step 2: Commit**

```bash
cd "/Users/amornchotsingh/Desktop/desktop files/moonnox/ddocumentuploader/archyr"
git add web/src/pages/Section4SpeedCost.tsx
git commit -m "feat: Section 4 concrete budget envelopes, model tiers, blast radius controls"
```

---

### Task 6: Create `Section5EvalTrust.tsx`

**Files:**
- Create: `web/src/pages/Section5EvalTrust.tsx`

- [ ] **Step 1: Create the file**

```tsx
import { MermaidBlock } from "../MermaidBlock";
import { diagramEvalGates, diagramObservability, diagramWeb } from "../diagrams";

export default function Section5EvalTrust() {
  return (
    <article className="prose">
      <h2>5 · Evaluation &amp; trust</h2>

      <h3>Day 1 / Day 90 / Day 365 eval roadmap</h3>
      <div className="table-wrapper">
        <table className="work-table">
          <thead>
            <tr>
              <th>Milestone</th>
              <th>What we measure</th>
              <th>Tooling</th>
              <th>Pass bar</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Day 1</strong></td>
              <td>
                <ul>
                  <li>10 golden QA pairs per deal type (SaaS, marketplace, fintech) — hand-curated</li>
                  <li>Lexical F1 on generated answers vs. expected</li>
                  <li>Recall@10 on retrieval</li>
                  <li>100% of memo drafts reviewed by a human before any partner sees them</li>
                  <li>Audit log coverage: every mutating tool call logged</li>
                </ul>
              </td>
              <td>
                <code>evaluation/metrics.py</code> (F1, Recall@10);{" "}
                <code>evaluation/data/golden.jsonl</code>;{" "}
                <code>POST /api/eval/run-batch</code>
              </td>
              <td>Lexical F1 &gt; 0.6; Recall@10 &gt; 0.70</td>
            </tr>
            <tr>
              <td><strong>Day 90</strong></td>
              <td>
                <ul>
                  <li>50+ golden rows per sector (expanded from real deal feedback)</li>
                  <li>Automated critic loop running on every memo draft (critic score exported)</li>
                  <li>Human review rate drops to ~20% (80% auto-approved, flagged exceptions reviewed)</li>
                  <li>Retrieval quality tracked via click-through (chunk quality scores)</li>
                  <li>Prompt variant A/B results from first 3 monthly cycles</li>
                </ul>
              </td>
              <td>
                LangSmith traces (if enabled); extended eval_run JSONL; chunk quality
                score table in Postgres
              </td>
              <td>
                Critic pass rate &gt; 80%; Recall@10 &gt; 0.80; &lt; 5% of memos
                require partner correction after auto-approval
              </td>
            </tr>
            <tr>
              <td><strong>Day 365</strong></td>
              <td>
                <ul>
                  <li>500+ golden rows across 3+ sectors with sector-specific rubrics</li>
                  <li>LLM judge (Claude Sonnet rubric scorer) running on every memo</li>
                  <li>
                    Deal outcome correlation: memos rated high at diligence time compared
                    to actual investment outcomes (early data, not statistically significant
                    yet)
                  </li>
                  <li>
                    Retrieval drift detection: weekly eval score trend; alert if Recall@10
                    drops &gt; 5pp from baseline (signals corpus staleness or index degradation)
                  </li>
                  <li>Partner satisfaction survey (NPS-style, quarterly)</li>
                </ul>
              </td>
              <td>
                Claude rubric judge; Grafana or Metabase dashboards on eval JSONL;
                deal outcome table linked to memo IDs
              </td>
              <td>
                LLM judge score &gt; 4.0/5 on 85% of memos; no downward trend in
                Recall@10 over trailing 30 days
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Hard gates vs. soft gates</h3>
      <MermaidBlock chart={diagramEvalGates} />
      <div className="table-wrapper">
        <table className="work-table">
          <thead>
            <tr>
              <th>Gate type</th>
              <th>Condition</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Hard — block</strong></td>
              <td>
                Citation chunk ID does not exist in the chunks table (hallucinated
                source)
              </td>
              <td>Output blocked; error returned; logged to audit</td>
            </tr>
            <tr>
              <td><strong>Hard — block</strong></td>
              <td>Job token budget exceeded</td>
              <td>Job terminated with BUDGET_EXCEEDED; no partial output shipped</td>
            </tr>
            <tr>
              <td><strong>Hard — block</strong></td>
              <td>Auth token missing on mutating route (when ARCHYR_REQUIRE_AUTH=true)</td>
              <td>401 response; request rejected before any LLM call</td>
            </tr>
            <tr>
              <td><strong>Soft — flag</strong></td>
              <td>Critic eval score &lt; 3.5/5</td>
              <td>Output ships to review queue; not visible to partner until approved</td>
            </tr>
            <tr>
              <td><strong>Soft — flag</strong></td>
              <td>Fewer than 3 relevant chunks retrieved (low confidence)</td>
              <td>
                Response includes a "low confidence" warning; partner can request a
                broader search
              </td>
            </tr>
            <tr>
              <td><strong>Soft — flag</strong></td>
              <td>Generated answer mentions a number not found in any retrieved chunk</td>
              <td>Flag added to response metadata; logged for review; answer ships with warning</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Avoiding the 95%-on-evals trap</h3>
      <p>
        A system can score 95% on a generic QA eval while being subtly wrong in the ways
        that matter to a partner reading a memo: conflating ARR and GMV, comparing a B2B
        SaaS startup to a consumer marketplace benchmark, or citing a revenue figure from
        the wrong reporting period.
      </p>
      <p><strong>Three mitigations:</strong></p>
      <ol>
        <li>
          <strong>Domain-specific rubrics, not generic fluency.</strong> The eval rubric
          has VC-specific dimensions: "Is the market size claim sourced?", "Is the
          competitive moat framed against the actual competitors in the market, not generic
          ones?", "Are the unit economics calculations internally consistent?" Generic
          ROUGE or lexical F1 cannot catch these — only a rubric written by a VC can.
        </li>
        <li>
          <strong>Shadow partner reviews in the first 90 days.</strong> Every auto-approved
          memo also goes to a partner for a spot-check (10 minutes per memo). The
          disagreement rate between auto-approval and partner review is the most honest
          signal about where the eval rubric is wrong.
        </li>
        <li>
          <strong>Failure mode cataloging.</strong> When a partner corrects a memo,
          categorize the error type: hallucination, wrong benchmark, stale data, wrong
          entity, tone. The distribution of error types tells you what to add to the
          rubric and what to fix in retrieval.
        </li>
      </ol>

      <h3>Diagram D — WebResearch (trust path)</h3>
      <MermaidBlock chart={diagramWeb} />
      <h3>Observability &amp; trust stack</h3>
      <MermaidBlock chart={diagramObservability} />
    </article>
  );
}
```

- [ ] **Step 2: Commit**

```bash
cd "/Users/amornchotsingh/Desktop/desktop files/moonnox/ddocumentuploader/archyr"
git add web/src/pages/Section5EvalTrust.tsx
git commit -m "feat: Section 5 day 1/90/365 eval roadmap, hard/soft gates, 95% eval trap"
```

---

### Task 7: Create `Section6Skepticism.tsx`

**Files:**
- Create: `web/src/pages/Section6Skepticism.tsx`

- [ ] **Step 1: Create the file**

```tsx
export default function Section6Skepticism() {
  return (
    <article className="prose">
      <h2>6 · What I'm skeptical of</h2>

      <h3>Overhyped: Deeply recursive multi-agent supervisor chains</h3>
      <p>
        The 2026 AI agent ecosystem celebrates graph complexity. Frameworks reward you
        for building supervisor-over-supervisor hierarchies where agents spawn agents that
        spawn reviewers that spawn correctors. Papers and demos make this look like the
        path to capable AI systems. In practice, for high-stakes knowledge work like VC
        diligence, it is how you build a system that produces confident wrong answers at
        scale and is nearly impossible to debug when it fails.
      </p>
      <p>
        The failure mode is specific: in a deep supervisor chain, an error introduced at
        layer N gets summarized, forwarded, and reframed by layers N+1 through N+K. By the
        time a partner reads the output, the original hallucination has been "reviewed" and
        "approved" by three agents, none of which had the source material. The chain gives
        the appearance of rigorous review without the substance.
      </p>
      <p>
        <strong>What I'd do instead:</strong> flat pipelines with one well-placed human
        checkpoint. Archyr's supervisor routes to a subgraph, the subgraph returns a
        structured result, a critic scores it — one level of review, one human gate before
        the partner sees it. The complexity budget goes into making the single-hop retrieval
        really good, not into building a tower of reviewers.
      </p>
      <p>
        <strong>The specific LangGraph footgun:</strong> conditional edges make it
        trivially easy to route back into the same subgraph indefinitely. A
        <code>needs_more_evidence</code> edge that loops WebResearch has no natural
        termination condition unless you add a hard counter. Most tutorial examples omit
        the counter. Most production incidents from this class of system involve a loop
        that ran 47 times and cost $200 before someone noticed.
      </p>

      <h3>Underrated: Eval-driven retrieval improvement as the primary learning loop</h3>
      <p>
        Every engineering conversation about "making the system smarter" anchors on model
        choice (should we switch to Opus?) or prompt engineering (what if we rewrite the
        system prompt?). The actual highest-ROI improvement loop for a document-centric
        system in 2026 is: <em>run evals → identify which queries retrieve weak chunks
        → fix the chunking strategy or add contextual prefixes → re-run evals → repeat</em>.
      </p>
      <p>
        This is faster than any model update, cheaper than fine-tuning, directly
        observable, and reverses if it makes things worse. Most teams treat retrieval as
        plumbing — they set up pgvector, tune the index once, and move on. Then they wonder
        why their LLM output is wrong, and they blame the model. The model is usually not
        the problem. The retrieved context is wrong, incomplete, or chunked in a way that
        strips the meaning from the numbers.
      </p>
      <p>
        <strong>Why it's underrated:</strong> it's unsexy. "We improved our chunking
        strategy and Recall@10 went from 0.68 to 0.81" doesn't get a conference talk.
        "We fine-tuned a model on our proprietary deal data" does. But the chunking fix
        shipped in a day and cost $0. The fine-tune took three weeks and degraded
        performance on queries outside the training distribution.
      </p>
      <p>
        <strong>Archyr's version:</strong> the <code>chunk_quality_score</code> feedback
        loop (click-through signal → hourly score update → monthly reranking review) is
        the primary self-improvement mechanism. Not model switching. Not fine-tuning.
        Retrieval-eval-reindex.
      </p>
    </article>
  );
}
```

- [ ] **Step 2: Commit**

```bash
cd "/Users/amornchotsingh/Desktop/desktop files/moonnox/ddocumentuploader/archyr"
git add web/src/pages/Section6Skepticism.tsx
git commit -m "feat: Section 6 skepticism — recursive agent chains overhyped, retrieval eval underrated"
```

---

### Task 8: Wire everything into `App.tsx`

**Files:**
- Modify: `web/src/App.tsx`

- [ ] **Step 1: Replace `App.tsx` with the updated version**

The new `App.tsx` imports the extracted page components, updates the nav labels to match the PDF's 6 decisions exactly, and remaps routes §3–§6. Replace the entire file:

```tsx
import type { ReactNode } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import { MermaidBlock } from "./MermaidBlock";
import { openApiDocsUrl, openApiSpecUrl } from "./openApiUrls";
import LiveDemo from "./pages/LiveDemo";
import Section1AgentHarness from "./pages/Section1AgentHarness";
import Section2DataLayer from "./pages/Section2DataLayer";
import Section3Memory from "./pages/Section3Memory";
import Section4SpeedCost from "./pages/Section4SpeedCost";
import Section5EvalTrust from "./pages/Section5EvalTrust";
import Section6Skepticism from "./pages/Section6Skepticism";

function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="layout">
      <aside className="nav">
        <h1>Archyr</h1>
        <nav>
          <Link to="/">Overview</Link>
          <Link to="/live" className="nav-highlight">
            Live demo
          </Link>
          <a href={openApiDocsUrl()} target="_blank" rel="noopener noreferrer">
            API docs
          </a>
          <a href={openApiSpecUrl()} target="_blank" rel="noopener noreferrer">
            OpenAPI JSON
          </a>
          <Link to="/section/1">1 · Agent harness</Link>
          <Link to="/section/2">2 · Data layer</Link>
          <Link to="/section/3">3 · Memory &amp; learning</Link>
          <Link to="/section/4">4 · Speed / cost / accuracy</Link>
          <Link to="/section/5">5 · Trust &amp; eval</Link>
          <Link to="/section/6">6 · Skepticism</Link>
        </nav>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}

function Home() {
  return (
    <article className="prose">
      <h2>Interactive architecture narrative</h2>
      <p>
        Frozen spine: <strong>FastAPI</strong> + <strong>LangGraph</strong> +{" "}
        <strong>Supabase (Postgres + pgvector)</strong> + <strong>React (Vite)</strong>.
      </p>
      <p>
        Six sections map 1:1 to the six architectural decisions in the take-home. Use the
        sections for diagrams A–F, framework comparisons, budget envelopes, FMA vocabulary,
        and evaluation hooks. API defaults to Vite dev proxy on port <code>5173</code>.
      </p>
      <p>
        <Link to="/live">Open the live demo</Link> to exercise the HTTP API end-to-end
        (invoke, ingest, jobs, tools registry, SSE stream, eval batch).
      </p>
      <p>
        <strong>OpenAPI:</strong>{" "}
        <a href={openApiDocsUrl()} target="_blank" rel="noopener noreferrer">
          Swagger UI
        </a>{" "}
        ·{" "}
        <a href={openApiSpecUrl()} target="_blank" rel="noopener noreferrer">
          <code>openapi.json</code>
        </a>{" "}
        (with the API running; Vite dev proxies from port <code>5173</code>, or set{" "}
        <code>VITE_API_BASE_URL</code> when the SPA is hosted separately).
      </p>

      <h3>Where the work shows up</h3>
      <table className="work-table">
        <thead>
          <tr>
            <th>Deliverable</th>
            <th>Narrative (sections)</th>
            <th>Runnable (Live demo)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Architecture story · diagrams A–F · tiers · FMA · comparisons</td>
            <td>§1–§6 + Overview</td>
            <td>—</td>
          </tr>
          <tr>
            <td>
              <code>POST /api/graphs/invoke</code>
            </td>
            <td>§1 (agent harness)</td>
            <td>Invoke panel</td>
          </tr>
          <tr>
            <td>
              <code>GET</code> / <code>POST /api/graphs/stream</code> (SSE skeleton)
            </td>
            <td>§4 (speed/cost)</td>
            <td>SSE panel</td>
          </tr>
          <tr>
            <td>
              <code>POST /api/ingest</code>
            </td>
            <td>§2 (data layer)</td>
            <td>Ingest panel</td>
          </tr>
          <tr>
            <td>
              <code>POST /api/jobs</code> · poll · <code>WS …/events</code>
            </td>
            <td>—</td>
            <td>Jobs panel</td>
          </tr>
          <tr>
            <td>
              <code>GET /api/tools</code>
            </td>
            <td>§1 (tool plane registry)</td>
            <td>Tools registry panel</td>
          </tr>
          <tr>
            <td>
              <code>POST /api/eval/run-batch</code>
            </td>
            <td>§5 (trust / eval)</td>
            <td>Eval panel</td>
          </tr>
          <tr>
            <td>
              <code>/health</code> · <code>/ready</code>
            </td>
            <td>—</td>
            <td>API status</td>
          </tr>
        </tbody>
      </table>
      <p className="work-footnote">
        Optional infra (Redis, LiteLLM, LangSmith, Postgres checkpoints, Supabase Storage,
        guardrails) is implemented server-side — enable via flags in{" "}
        <code>backend/.env.example</code>.
      </p>
    </article>
  );
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/live" element={<LiveDemo />} />
        <Route path="/section/1" element={<Section1AgentHarness />} />
        <Route path="/section/2" element={<Section2DataLayer />} />
        <Route path="/section/3" element={<Section3Memory />} />
        <Route path="/section/4" element={<Section4SpeedCost />} />
        <Route path="/section/5" element={<Section5EvalTrust />} />
        <Route path="/section/6" element={<Section6Skepticism />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
```

- [ ] **Step 2: Run build to verify no TypeScript or import errors**

```bash
cd "/Users/amornchotsingh/Desktop/desktop files/moonnox/ddocumentuploader/archyr/web"
npm run build 2>&1
```

Expected: Build completes with no errors. If TypeScript errors appear, fix them before committing (they will be import path or type errors in the new files).

- [ ] **Step 3: Commit**

```bash
cd "/Users/amornchotsingh/Desktop/desktop files/moonnox/ddocumentuploader/archyr"
git add web/src/App.tsx
git commit -m "feat: wire extracted section pages into App.tsx with correct PDF-aligned nav"
```

---

### Task 9: Add `table-wrapper` CSS and verify all sections render

**Files:**
- Modify: `web/src/styles.css`

- [ ] **Step 1: Read the current styles to understand existing classes**

Read `web/src/styles.css` first to understand what's already defined, then add the `table-wrapper` class if it's not present (the large comparison tables need horizontal scroll on small screens).

- [ ] **Step 2: Add `table-wrapper` if missing**

Look for `.table-wrapper` in `web/src/styles.css`. If not present, add at the end:

```css
.table-wrapper {
  overflow-x: auto;
  margin: 1rem 0;
}

.table-wrapper table {
  min-width: 600px;
}
```

- [ ] **Step 3: Verify the app renders all six sections**

```bash
cd "/Users/amornchotsingh/Desktop/desktop files/moonnox/ddocumentuploader/archyr/web"
npm run build 2>&1 | tail -10
```

Expected: `✓ built in X.XXs` with no errors.

- [ ] **Step 4: Commit**

```bash
cd "/Users/amornchotsingh/Desktop/desktop files/moonnox/ddocumentuploader/archyr"
git add web/src/styles.css
git commit -m "style: add table-wrapper for horizontal scroll on wide comparison tables"
```

---

## Self-Review Against Spec

| PDF Requirement | Covered by |
|---|---|
| §1 Real comparative analysis of agent frameworks | Task 2 — full table with failure modes, upgrade paths |
| §1 Coordination patterns with where each shows up | Task 2 — coordination pattern table |
| §1 Skill vs. subagent vs. tool vs. MCP decision rule | Task 2 — decision rule table |
| §1 Filesystem-native skills stance | Task 2 — written stance with production caveat |
| §2 Honest tradeoff analysis (pgvector, Neo4j, DuckDB, Redis, object storage) | Task 3 — full tradeoff table |
| §2 Entity resolution (Lumenflow walkthrough) | Task 3 — step-by-step + failure mode + diagram |
| §2 Graph structure vs. relational join analysis | Task 3 — explicit decision rule |
| §2 Agent query API design | Task 3 — retrieve_hybrid abstraction explained |
| §3 Memory landscape survey (MemPalace, HippoRAG, EM-LLM, Titans, Anthropic) | Task 4 — adopt/reject table |
| §3 Temporal validity model | Task 4 — effective_date + superseded_by pattern |
| §3 Self-learning loop with specific signals and cadences | Task 4 — signal table with cadences |
| §3 Approval gates | Task 4 — who approves each update type |
| §4 Concrete per-workflow budget envelopes | Task 5 — cost table with $ estimates |
| §4 When to pay for Opus vs. Sonnet vs. Haiku | Task 5 — explicit decision rules |
| §4 Extended thinking — which steps deserve it | Task 5 — per workflow |
| §4 Blast radius controls and circuit breakers | Task 5 — 5 specific controls |
| §5 Day 1 / Day 90 / Day 365 eval roadmap | Task 6 — milestone table |
| §5 Hard gates vs. soft gates | Task 6 — gate table + diagram |
| §5 Avoiding the 95% eval trap | Task 6 — 3 mitigations |
| §6 Skepticism (overhyped + underrated) | Task 7 — specific opinions, not generic |
| Nav alignment to PDF's 6 decisions | Task 8 — App.tsx rewrite |
| Build passes | Task 8 Step 2 + Task 9 Step 3 |
