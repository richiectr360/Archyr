import { MermaidBlock } from "../MermaidBlock";
import { diagramDispatch, diagramSupervisor } from "../diagrams";
import DecisionTree from "../components/DecisionTree";
import FrameworkComparison from "../components/FrameworkComparison";

export default function Section1AgentHarness() {
  return (
    <article className="prose">
      <h2>1 · Agent harness &amp; orchestration</h2>
      <div className="answer-card">
        <p className="answer-label">Answer first</p>
        <p>
          Use LangGraph as the harness because Archyr needs durable, inspectable routing
          between ingestion, private-deal QA, web research, memo drafting, and a bounded
          reviewer loop.
        </p>
      </div>

      <h3>Choice: LangGraph</h3>
      <p>
        LangGraph is Archyr's agent harness. The decision comes down to three things a VC
        CRM actually needs that most alternatives cannot give you at the same time:{" "}
        <em>graph-native conditional routing</em> (intents fork to different subgraphs),{" "}
        <em>persistent thread checkpointing</em> (a deal diligence session spanning hours or
        days survives a restart), and <em>streaming-compatible node execution</em> (SSE path
        for real-time partner queries). LangGraph delivers all three without requiring you to
        hand-roll the state machine.
      </p>

      <h3>Real comparison — where each framework breaks</h3>
      <p className="demo-hint">Select a framework to see its strengths, failure modes, and upgrade path.</p>
      <FrameworkComparison />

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
      <p className="demo-hint">Answer the questions to find the right primitive for your use case.</p>
      <DecisionTree />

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

      <h3>Diagram A — Supervisor routing for VC diligence</h3>
      <div className="diagram-callout">
        <p>
          <strong>PDF question answered:</strong> Q1 — agent harness and orchestration.
        </p>
        <p>
          <strong>Architecture claim:</strong> LangGraph is the right core because Archyr
          needs explicit stage routing among ingestion, private deal QA, web research, memo
          drafting, critic review, and partner approval.
        </p>
        <p>
          <strong>Why it matters for Archyr:</strong> A diligence workflow spans hours or
          days and must be debuggable when a memo needs more evidence before a partner sees it.
        </p>
      </div>
      <MermaidBlock chart={diagramSupervisor} />
      <h3>Diagram E — Dispatcher (fan-out / fan-in)</h3>
      <div className="diagram-callout">
        <p>
          <strong>PDF question answered:</strong> Q1 — which coordination patterns Archyr
          actually needs.
        </p>
        <p>
          <strong>Architecture claim:</strong> Use fan-out for parallel evidence gathering,
          then fan-in to one auditable context instead of nesting reviewers indefinitely.
        </p>
        <p>
          <strong>Why it matters for Archyr:</strong> Market maps, competitive landscapes,
          and customer signals can run in parallel while still preserving one auditable
          context for the memo.
        </p>
      </div>
      <MermaidBlock chart={diagramDispatch} />

      <h3>Sources</h3>
      <ul className="sources">
        <li><a href="https://github.com/langchain-ai/langgraph" target="_blank" rel="noopener noreferrer">LangGraph — GitHub (langchain-ai/langgraph)</a></li>
        <li><a href="https://langchain-ai.github.io/langgraph/concepts/multi_agent/" target="_blank" rel="noopener noreferrer">LangGraph multi-agent concepts — conditional edges, checkpointing, subgraphs</a></li>
        <li><a href="https://github.com/openai/swarm" target="_blank" rel="noopener noreferrer">OpenAI Swarm README — "experimental educational framework, not for production"</a></li>
        <li><a href="https://ai.pydantic.dev/" target="_blank" rel="noopener noreferrer">Pydantic AI — agent framework docs</a></li>
        <li><a href="https://mastra.ai/docs" target="_blank" rel="noopener noreferrer">Mastra — TypeScript-native agent framework</a></li>
        <li><a href="https://github.com/crewAIInc/crewAI" target="_blank" rel="noopener noreferrer">CrewAI — GitHub</a></li>
        <li><a href="https://docs.anthropic.com/en/docs/agents-and-tools/computer-use" target="_blank" rel="noopener noreferrer">Anthropic Agent SDK — tool use and computer use docs</a></li>
        <li><a href="https://www.anthropic.com/news/model-context-protocol" target="_blank" rel="noopener noreferrer">Model Context Protocol (MCP) — Anthropic announcement</a></li>
      </ul>
    </article>
  );
}
