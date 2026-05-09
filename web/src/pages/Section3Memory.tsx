import { MermaidBlock } from "../MermaidBlock";
import { diagramMemoryArchitecture, diagramSelfLearningLoop } from "../diagrams";

export default function Section3Memory() {
  return (
    <article className="prose">
      <h2>3 · Memory &amp; self-learning</h2>
      <div className="answer-card">
        <p className="answer-label">Answer first</p>
        <p>
          Make memory external, versioned, and eval-driven: active thread state, per-deal
          evidence, and cross-deal facts improve retrieval and routing without retraining a
          foundation model.
        </p>
      </div>

      <h3>The actual architecture (not "design-only")</h3>
      <p>
        Archyr's memory has three layers that correspond to how humans use working, episodic,
        and semantic memory. The second SaaS deal benefits from the first because semantic
        memory (facts extracted and normalized across deals) is shared. The first deal's
        retrieval patterns, entity graph, and eval signals improve the index the second
        deal searches against.
      </p>
      <div className="diagram-callout">
        <p>
          <strong>PDF question answered:</strong> Q3 — persistent memory across sessions
          and deals.
        </p>
        <p>
          <strong>Architecture claim:</strong> Keep memory external, versioned, and split
          by lifecycle: active thread state, per-deal evidence, and cross-deal facts.
        </p>
        <p>
          <strong>Why it matters for Archyr:</strong> The second SaaS diligence should
          inherit reusable sector facts and retrieval patterns without putting stale facts
          into the model context forever.
        </p>
      </div>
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
      <div className="diagram-callout">
        <p>
          <strong>PDF question answered:</strong> Q3 — what learns, on what signal, on
          what cadence, and who approves updates.
        </p>
        <p>
          <strong>Architecture claim:</strong> The learning loop should update retrieval,
          prompts, routers, and skills from eval and partner signals, with approval gates
          before behavior changes.
        </p>
        <p>
          <strong>Why it matters for Archyr:</strong> Archyr improves without retraining a
          foundation model; it learns from memo approvals, critic scores, citation usage,
          and partner feedback.
        </p>
      </div>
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

      <h3>Sources</h3>
      <ul className="sources">
        <li><a href="https://arxiv.org/abs/2405.14831" target="_blank" rel="noopener noreferrer">HippoRAG: Neurobiologically Inspired Long-Term Memory for LLMs (arxiv 2405.14831)</a></li>
        <li><a href="https://arxiv.org/abs/2501.00663" target="_blank" rel="noopener noreferrer">Titans: Learning to Memorize at Test Time — Google DeepMind (arxiv 2501.00663)</a></li>
        <li><a href="https://arxiv.org/abs/2407.09450" target="_blank" rel="noopener noreferrer">EM-LLM: Human-Like Episodic Memory for Infinite Context LLMs (arxiv 2407.09450)</a></li>
        <li><a href="https://www.anthropic.com/news/contextual-retrieval" target="_blank" rel="noopener noreferrer">Anthropic: Contextual Retrieval — chunk prefix injection technique</a></li>
        <li><a href="https://docs.anthropic.com/en/docs/agents-and-tools/memory" target="_blank" rel="noopener noreferrer">Anthropic memory patterns — external memory via tool use</a></li>
      </ul>
    </article>
  );
}
