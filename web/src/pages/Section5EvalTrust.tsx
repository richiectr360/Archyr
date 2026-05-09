import { MermaidBlock } from "../MermaidBlock";
import { diagramEvalGates, diagramObservability, diagramWeb } from "../diagrams";
import EvalTimeline from "../components/EvalTimeline";

export default function Section5EvalTrust() {
  return (
    <article className="prose">
      <h2>5 · Evaluation &amp; trust</h2>
      <div className="answer-card">
        <p className="answer-label">Answer first</p>
        <p>
          Trust comes from layered gates: block hallucinated citations and budget overruns,
          flag weak evidence and ungrounded metrics, and use partner review plus failure
          catalogs to keep evals honest.
        </p>
      </div>

      <h3>Day 1 / Day 90 / Day 365 eval roadmap</h3>
      <p className="demo-hint">Click a milestone to see what's measured, what tooling drives it, and the pass bar.</p>
      <EvalTimeline />

      <h3>Hard gates vs. soft gates</h3>
      <div className="diagram-callout">
        <p>
          <strong>PDF question answered:</strong> Q5 — hard gates, soft gates, and trust.
        </p>
        <p>
          <strong>Architecture claim:</strong> Block hallucinated citations, flag weak
          evidence or ungrounded metrics, and route ambiguous outputs to partner review.
        </p>
        <p>
          <strong>Why it matters for Archyr:</strong> A memo can look polished while
          confusing ARR with GMV, citing stale reporting periods, or using generic
          benchmarks; trust requires domain-specific gates.
        </p>
      </div>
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
      <div className="diagram-callout">
        <p>
          <strong>PDF question answered:</strong> Q5 — how external claims become auditable.
        </p>
        <p>
          <strong>Architecture claim:</strong> Public web research should return curated,
          deduplicated source bundles with quotes that can travel into memo citations, not
          untraceable summaries.
        </p>
        <p>
          <strong>Why it matters for Archyr:</strong> Market size, competitor, and founder
          background claims can influence investment memos, so each claim needs a source
          path a partner can inspect.
        </p>
      </div>
      <MermaidBlock chart={diagramWeb} />
      <h3>Observability &amp; trust stack</h3>
      <div className="diagram-callout">
        <p>
          <strong>PDF question answered:</strong> Q5 — how Archyr knows it is working over time.
        </p>
        <p>
          <strong>Architecture claim:</strong> Trace outputs, citations, audits, eval JSONL,
          and failure catalogs together; no single score is enough.
        </p>
        <p>
          <strong>Why it matters for Archyr:</strong> The system can score well on a golden
          set while failing in partner-relevant ways, so trust needs operational feedback
          and failure-mode review.
        </p>
      </div>
      <MermaidBlock chart={diagramObservability} />

      <h3>Sources</h3>
      <ul className="sources">
        <li><a href="https://docs.ragas.io/en/stable/concepts/metrics/" target="_blank" rel="noopener noreferrer">RAGAS — faithfulness, answer relevance, context precision metrics</a></li>
        <li><a href="https://docs.smith.langchain.com/evaluation" target="_blank" rel="noopener noreferrer">LangSmith evaluation — tracing and dataset-based eval</a></li>
        <li><a href="https://www.anthropic.com/news/evaluating-ai-systems" target="_blank" rel="noopener noreferrer">Anthropic on evaluating AI systems — rubric design and human review</a></li>
        <li>In-repo: <code>evaluation/metrics.py</code> — lexical F1, Recall@10, MRR, trajectory metrics</li>
        <li>In-repo: <code>evaluation/data/golden.jsonl</code> — golden QA dataset for regression</li>
      </ul>
    </article>
  );
}
