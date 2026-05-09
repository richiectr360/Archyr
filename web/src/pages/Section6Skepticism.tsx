import { MermaidBlock } from "../MermaidBlock";
import { diagramSkepticismContrast } from "../diagrams";

export default function Section6Skepticism() {
  return (
    <article className="prose">
      <h2>6 · What I'm skeptical of</h2>
      <div className="answer-card">
        <p className="answer-label">Answer first</p>
        <p>
          The overhyped pattern is recursive agent hierarchy; the underrated work is
          eval-driven retrieval improvement. Archyr should spend complexity budget on
          better evidence, not deeper chains of agents reviewing agents.
        </p>
      </div>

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
        trivially easy to route back into the same subgraph indefinitely. A{" "}
        <code>needs_more_evidence</code> edge that loops WebResearch has no natural
        termination condition unless you add a hard counter. Most tutorial examples omit
        the counter. Most production incidents from this class of system involve a loop
        that ran 47 times and cost $200 before someone noticed.
      </p>

      <h3>Visual stance — what Archyr rejects vs. adopts</h3>
      <div className="diagram-callout">
        <p>
          <strong>PDF question answered:</strong> Q6 — what is overhyped, what is
          underrated, and what Archyr would do instead.
        </p>
        <p>
          <strong>Architecture claim:</strong> Reject deep recursive supervisor chains;
          adopt focused subgraphs, one critic pass, and a human gate for high-stakes outputs.
        </p>
        <p>
          <strong>Why it matters for Archyr:</strong> VC diligence failures are expensive
          because they look plausible. Flat, inspectable workflows make the source of a
          memo claim easier to debug.
        </p>
      </div>
      <MermaidBlock chart={diagramSkepticismContrast} />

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

      <h3>Sources</h3>
      <ul className="sources">
        <li><a href="https://langchain-ai.github.io/langgraph/how-tos/branching/" target="_blank" rel="noopener noreferrer">LangGraph conditional edges — how fan-out loops are constructed (and how to bound them)</a></li>
        <li><a href="https://www.anthropic.com/news/contextual-retrieval" target="_blank" rel="noopener noreferrer">Anthropic contextual retrieval — the retrieval-eval-reindex loop in practice</a></li>
        <li><a href="https://arxiv.org/abs/2312.10997" target="_blank" rel="noopener noreferrer">Self-RAG: Learning to Retrieve, Generate, and Critique (arxiv 2312.10997) — agentic RAG with self-correction</a></li>
      </ul>
    </article>
  );
}
