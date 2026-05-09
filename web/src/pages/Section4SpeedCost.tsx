import { useState } from "react";
import { MermaidBlock } from "../MermaidBlock";
import { diagramGateway, diagramQA } from "../diagrams";

const WORKFLOWS = {
  ingest: { label: "Ingest 200-page data room", min: 0.20, max: 0.50 },
  memo:   { label: "Draft investment memo",      min: 0.50, max: 1.20 },
  qa:     { label: "Answer partner ad-hoc question", min: 0.05, max: 0.15 },
  score:  { label: "Score new pipeline company", min: 0.15, max: 0.30 },
} as const;

function CostCalculator() {
  const [workflow, setWorkflow] = useState<keyof typeof WORKFLOWS>("memo");
  const [runs, setRuns] = useState(20);
  const { min, max } = WORKFLOWS[workflow];
  const mid = ((min + max) / 2 * runs).toFixed(2);
  return (
    <div className="cost-calc">
      <div className="cost-calc-inputs">
        <label>
          Workflow
          <select value={workflow} onChange={e => setWorkflow(e.target.value as keyof typeof WORKFLOWS)}>
            {(Object.keys(WORKFLOWS) as (keyof typeof WORKFLOWS)[]).map(k => (
              <option key={k} value={k}>{WORKFLOWS[k].label}</option>
            ))}
          </select>
        </label>
        <label>
          Runs / month
          <input
            type="number"
            min={1}
            max={10000}
            value={runs}
            onChange={e => setRuns(Math.max(1, parseInt(e.target.value) || 1))}
          />
        </label>
      </div>
      <div className="cost-calc-result">
        <span className="cost-range">${(min * runs).toFixed(2)} – ${(max * runs).toFixed(2)}</span>
        <span className="cost-label">estimated monthly cost · midpoint ~${mid}</span>
      </div>
    </div>
  );
}

export default function Section4SpeedCost() {
  return (
    <article className="prose">
      <h2>4 · Speed, accuracy &amp; cost</h2>
      <div className="answer-card">
        <p className="answer-label">Answer first</p>
        <p>
          Route by workflow risk: cheap models for extraction, Sonnet for grounded
          synthesis and QA, rare Opus escalation for high-stakes contradictions, with
          prompt caching, token caps, and circuit breakers around every path.
        </p>
      </div>

      <h3>Per-workflow budget envelopes</h3>
      <p className="assumption-note">
        Pricing and model names are planning assumptions for the 2026 take-home context;
        the durable architecture decision is the tiering policy, not a hard dependency on
        a specific vendor price sheet.
      </p>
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
              <td>BM25 + dense + RRF fusion + reranker</td>
              <td>
                All production retrieval paths. BM25 catches exact term matches (company
                names, metric labels); dense catches semantic matches (paraphrased
                claims). RRF fusion combines without requiring score normalization; a
                cross-encoder reranker is applied for memo drafting and high-stakes partner
                answers where citation order matters.
              </td>
              <td>Recall@10 &gt; 0.75; MRR improves after reranking</td>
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
              <td>Reranker only on high-value paths</td>
              <td>
                Do not rerank every cheap lookup. Use it when the answer feeds an investment
                memo, partner-facing diligence answer, or metric claim where the top citation
                must be the best evidence, not merely relevant evidence.
              </td>
              <td>
                Top-1 citation acceptance rate in partner review; reduced "wrong source"
                corrections.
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
      <p>An ingestion job that loops on itself, or a memo draft that triggers recursive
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

      <h3>Cost calculator</h3>
      <p>Adjust workflow and monthly run count to estimate spend.</p>
      <CostCalculator />

      <h3>Diagram B — PrivateDealQA (retrieval path)</h3>
      <div className="diagram-callout">
        <p>
          <strong>PDF question answered:</strong> Q4 and Q5 — fast partner QA with
          grounded evidence and trust checks.
        </p>
        <p>
          <strong>Architecture claim:</strong> Most ad-hoc questions should use fast
          hybrid retrieval plus one bounded query-widening path, not extended thinking by default.
        </p>
        <p>
          <strong>Why it matters for Archyr:</strong> A partner asking about ARR,
          expansion, or customer concentration needs low-latency answers with citations,
          not an expensive multi-agent research loop every time.
        </p>
      </div>
      <MermaidBlock chart={diagramQA} />
      <h3>Diagram F — LLM Gateway (tier routing)</h3>
      <div className="diagram-callout">
        <p>
          <strong>PDF question answered:</strong> Q4 — when to pay for stronger models,
          when cheaper models are enough, and how to cap blast radius.
        </p>
        <p>
          <strong>Architecture claim:</strong> Route extraction to cheap models, synthesis
          to Sonnet, rare high-stakes escalations to Opus, and keep caching, budget caps,
          circuit breakers, and cost logs in the gateway.
        </p>
        <p>
          <strong>Why it matters for Archyr:</strong> Diligence needs a budget envelope:
          ingest can be cheap and async, memo synthesis can spend more, and runaway loops
          must fail closed.
        </p>
      </div>
      <MermaidBlock chart={diagramGateway} />

      <h3>Sources</h3>
      <ul className="sources">
        <li><a href="https://www.anthropic.com/pricing" target="_blank" rel="noopener noreferrer">Anthropic model pricing — Opus, Sonnet, Haiku per-token rates</a></li>
        <li><a href="https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching" target="_blank" rel="noopener noreferrer">Anthropic prompt caching — up to 90% cost reduction on repeated context</a></li>
        <li><a href="https://docs.anthropic.com/en/docs/build-with-claude/extended-thinking" target="_blank" rel="noopener noreferrer">Anthropic extended thinking — when to use and token budget guidance</a></li>
        <li><a href="https://www.anthropic.com/news/contextual-retrieval" target="_blank" rel="noopener noreferrer">Anthropic contextual retrieval — chunk prefix injection, BM25 + dense hybrid</a></li>
        <li><a href="https://platform.openai.com/docs/guides/embeddings" target="_blank" rel="noopener noreferrer">OpenAI text-embedding-3-small — $0.02/1M tokens (embedding cost baseline)</a></li>
      </ul>
    </article>
  );
}
