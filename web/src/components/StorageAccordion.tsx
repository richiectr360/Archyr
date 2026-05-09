import { useState } from "react";

type Verdict = "adopt" | "reject" | "optional" | "roadmap";

const OPTIONS = [
  {
    id: "pgvector",
    label: "Postgres + pgvector",
    tag: "✓ chosen",
    verdict: "adopt" as Verdict,
    verdictLabel: "Adopt",
    strength: "Single system for structured data + vector similarity + FTS. One connection pool, one backup policy, one query planner. Supabase manages ops. RLS available for multi-tenant isolation.",
    failure: "pgvector's HNSW index degrades above ~10M vectors without re-indexing. Approximate nearest-neighbor accuracy drops if the index isn't tuned (ef_construction, m parameters). Not the fastest pure-vector system.",
    decision: "At Archyr's scale (hundreds of deals, tens of thousands of chunks), pgvector's limits are years away. Operational simplicity wins for a 2-person team.",
  },
  {
    id: "dedicated-vector",
    label: "Postgres + Pinecone / Weaviate",
    tag: null,
    verdict: "reject" as Verdict,
    verdictLabel: "Reject MVP",
    strength: "Purpose-built ANN performance; filtering at scale; managed index maintenance.",
    failure: "Two systems to operate: schema drift between Postgres entities and vector DB metadata is a silent data quality bug. Two connection pools, two failure domains. Syncing deletions is non-trivial.",
    decision: "The ops complexity isn't justified at this scale. Re-evaluate at 5M+ chunks.",
  },
  {
    id: "neo4j",
    label: "Neo4j / graph DB",
    tag: null,
    verdict: "reject" as Verdict,
    verdictLabel: "Reject MVP",
    strength: "Native relationship traversal; Cypher is expressive for multi-hop queries (founder → company → co-investor → portfolio company).",
    failure: "Another system to operate. Most \"graph\" queries in a VC CRM are 1–2 hops and are faster as indexed JOIN in Postgres. Graph DBs earn their keep when hop depth is unpredictable.",
    decision: "Reject for MVP; revisit if relationship traversal depth grows. A relationships table with indexed foreign keys handles actual query patterns.",
  },
  {
    id: "kuzu",
    label: "Kùzu (embedded graph DB)",
    tag: null,
    verdict: "optional" as Verdict,
    verdictLabel: "Analytics only",
    strength: "Embedded (no separate server); fast Cypher over local data; good for analytics-style graph workloads.",
    failure: "Embedded means single-process — not suitable for a multi-worker API deployment. Sync to/from Postgres adds complexity.",
    decision: "Interesting for offline analytics. Not for the live API path.",
  },
  {
    id: "duckdb",
    label: "DuckDB",
    tag: null,
    verdict: "roadmap" as Verdict,
    verdictLabel: "Roadmap",
    strength: "Columnar; fast aggregations over deal pipeline metrics; zero-ops.",
    failure: "Write-heavy workloads (ingest) stress DuckDB. Not designed as a primary OLTP store. Syncing from Postgres adds latency.",
    decision: "Use as a read replica for partner-facing analytics dashboards (fund metrics, sector summaries). Not MVP.",
  },
  {
    id: "redis",
    label: "Redis",
    tag: null,
    verdict: "optional" as Verdict,
    verdictLabel: "Optional",
    strength: "Sub-millisecond exact-match cache for repeated LLM calls; session state; pub/sub for job fan-out.",
    failure: "Volatile by default — not a durable store. Data loss on restart unless persistence is configured. Adds another service to operate.",
    decision: "REDIS_URL enables exact-match cache in model_gateway and pub/sub for WebSocket job events. Off by default; enable in prod when repeated queries appear.",
  },
  {
    id: "object-storage",
    label: "Object storage (Supabase Storage / S3)",
    tag: null,
    verdict: "adopt" as Verdict,
    verdictLabel: "Adopt",
    strength: "Cheap, durable, unlimited blob storage. Signed URLs for secure access.",
    failure: "Not queryable. Cannot do semantic search over raw PDFs — must extract and chunk first.",
    decision: "All source files (PDFs, CSVs, emails) land in object storage; only derived chunks/embeddings go to Postgres.",
  },
] as const;

const VERDICT_COLOR: Record<Verdict, string> = {
  adopt: "#059669",
  reject: "#dc2626",
  optional: "#d97706",
  roadmap: "#2563eb",
};

export default function StorageAccordion() {
  const [open, setOpen] = useState<string>("pgvector");

  return (
    <div className="accordion">
      {OPTIONS.map(opt => {
        const isOpen = open === opt.id;
        return (
          <div key={opt.id} className={`accordion-item${isOpen ? " accordion-item--open" : ""}`}>
            <button
              className="accordion-header"
              onClick={() => setOpen(isOpen ? "" : opt.id)}
              aria-expanded={isOpen}
            >
              <span className="accordion-label">
                {opt.label}
                {opt.tag && <span className="accordion-chosen-tag">{opt.tag}</span>}
              </span>
              <span
                className="accordion-verdict"
                style={{ color: VERDICT_COLOR[opt.verdict] }}
              >
                {opt.verdictLabel}
              </span>
              <span className="accordion-chevron">{isOpen ? "▲" : "▼"}</span>
            </button>
            {isOpen && (
              <div className="accordion-body">
                <dl className="accordion-dl">
                  <dt>Strength</dt>
                  <dd>{opt.strength}</dd>
                  <dt>Failure mode</dt>
                  <dd>{opt.failure}</dd>
                  <dt>Verdict for Archyr MVP</dt>
                  <dd>{opt.decision}</dd>
                </dl>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
