import { MermaidBlock } from "../MermaidBlock";
import { diagramDataPlane, diagramEntityResolution, diagramIngest } from "../diagrams";
import StorageAccordion from "../components/StorageAccordion";

export default function Section2DataLayer() {
  return (
    <article className="prose">
      <h2>2 · Multi-database backend &amp; data layer</h2>
      <div className="answer-card">
        <p className="answer-label">Answer first</p>
        <p>
          Start with Supabase Postgres, pgvector, full-text search, and object storage;
          delay a dedicated vector or graph database until scale or traversal depth proves
          the extra operational surface is worth it.
        </p>
      </div>

      <h3>Choice: Postgres + pgvector + FTS (no separate vector DB)</h3>
      <p>
        Archyr's data layer is a single logical store: <strong>PostgreSQL</strong> (via Supabase)
        handles structured entities, full-text search, and vector similarity via{" "}
        <strong>pgvector</strong>. Raw blobs go to <strong>Supabase Storage</strong>. That's it.
        No separate vector database product, no graph database, no DuckDB sidecar in the MVP.
      </p>

      <h3>Storage tradeoff analysis</h3>
      <p className="demo-hint">Click any option to expand its strengths, failure modes, and verdict.</p>
      <StorageAccordion />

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
      <div className="diagram-callout">
        <p>
          <strong>PDF question answered:</strong> Q2 — entity resolution across deck,
          email, and web sources.
        </p>
        <p>
          <strong>Architecture claim:</strong> Resolution should combine normalization,
          source confidence, and human review thresholds instead of trusting embedding
          similarity alone.
        </p>
        <p>
          <strong>Why it matters for Archyr:</strong> Unsafe merges corrupt revenue,
          market, and founder facts across deals; missed merges fragment retrieval.
        </p>
      </div>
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
      <div className="diagram-callout">
        <p>
          <strong>PDF question answered:</strong> Q2 — storage systems and the agent query API.
        </p>
        <p>
          <strong>Architecture claim:</strong> Agents call <code>retrieve_hybrid</code>;
          Postgres, pgvector, full-text search, object storage, and relationship tables
          stay behind a service boundary.
        </p>
        <p>
          <strong>Why it matters for Archyr:</strong> A two-person team gets one operational
          data plane while preserving an upgrade path if graph traversal or vector scale
          eventually outgrows Postgres.
        </p>
      </div>
      <MermaidBlock chart={diagramDataPlane} />

      <h3>Diagram C — Ingest pipeline to queryable knowledge</h3>
      <p>
        Ingest is the write path to the data layer. MIME routing classifies each input
        (PDF, CSV, email, transcript, URL) and sends it through the appropriate extractor
        before chunking and embedding.
      </p>
      <div className="diagram-callout">
        <p>
          <strong>PDF question answered:</strong> Q2 — how mixed raw materials become
          structured outputs and retrievable knowledge.
        </p>
        <p>
          <strong>Architecture claim:</strong> The same ingest path feeds both derived
          diligence outputs and reusable retrieval primitives: chunks, entities, facts,
          aliases, artifact pointers, and lineage records.
        </p>
        <p>
          <strong>Why it matters for Archyr:</strong> Decks, Stripe exports, founder emails,
          and meeting transcripts need to converge into one knowledge base before agents can
          draft memos or answer partner questions reliably.
        </p>
      </div>
      <MermaidBlock chart={diagramIngest} />

      <h3>Sources</h3>
      <ul className="sources">
        <li><a href="https://github.com/pgvector/pgvector" target="_blank" rel="noopener noreferrer">pgvector — open-source vector similarity for Postgres</a></li>
        <li><a href="https://supabase.com/docs/guides/ai/vector-columns" target="_blank" rel="noopener noreferrer">Supabase vector columns + pgvector guide</a></li>
        <li><a href="https://kuzudb.com/" target="_blank" rel="noopener noreferrer">Kùzu — embeddable property graph DBMS</a></li>
        <li><a href="https://arxiv.org/abs/2405.14831" target="_blank" rel="noopener noreferrer">HippoRAG: Neurobiologically Inspired Long-Term Memory for LLMs (arxiv 2405.14831)</a></li>
        <li><a href="https://duckdb.org/why_duckdb" target="_blank" rel="noopener noreferrer">DuckDB — why an in-process analytical DB</a></li>
        <li><a href="https://supabase.com/storage" target="_blank" rel="noopener noreferrer">Supabase Storage — object storage with signed URLs</a></li>
      </ul>
    </article>
  );
}
