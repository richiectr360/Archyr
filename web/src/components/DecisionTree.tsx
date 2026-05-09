import { useState } from "react";

type Node =
  | { type: "question"; id: string; text: string; yes: string; no: string }
  | { type: "leaf"; id: string; label: string; color: string; description: string; example: string };

const NODES: Node[] = [
  {
    type: "question",
    id: "q1",
    text: "Does the capability live outside your process boundary (third-party service, user's IDE, another microservice)?",
    yes: "leaf-mcp",
    no: "q2",
  },
  {
    type: "question",
    id: "q2",
    text: "Is the task expensive — long context, many tool calls — and the caller only needs a result, not the full trace?",
    yes: "leaf-subagent",
    no: "q3",
  },
  {
    type: "question",
    id: "q3",
    text: "Is the behavior reusable and stable enough to codify, but varies by invocation context?",
    yes: "leaf-skill",
    no: "leaf-tool",
  },
  {
    type: "leaf",
    id: "leaf-mcp",
    label: "MCP Server",
    color: "#7c3aed",
    description: "External system with its own lifecycle, auth, and schema — accessed via a standardized protocol.",
    example: "HubSpot MCP for CRM pull; Notion MCP for founder document access.",
  },
  {
    type: "leaf",
    id: "leaf-subagent",
    label: "Subagent",
    color: "#0891b2",
    description: "Isolated execution with summary-only return. Protects the supervisor's context window.",
    example: "WebResearch subgraph: supervisor hands off a query, gets back a structured summary.",
  },
  {
    type: "leaf",
    id: "leaf-skill",
    label: "Skill",
    color: "#059669",
    description: "Reusable prompt + logic unit loaded from the filesystem when the agent needs it, not always in context.",
    example: "revenue_classifier.md: tells the agent how to classify ARR vs. MRR vs. NRR from financial exports.",
  },
  {
    type: "leaf",
    id: "leaf-tool",
    label: "Tool",
    color: "#d97706",
    description: "Deterministic function with a typed input/output. No model needed. Stateless or reads shared state.",
    example: "retrieve_hybrid, ingest_upload, redis_exact_cache.",
  },
];

const nodeMap = Object.fromEntries(NODES.map(n => [n.id, n]));

export default function DecisionTree() {
  const [currentId, setCurrentId] = useState<string>("q1");
  const [history, setHistory] = useState<string[]>([]);

  const current = nodeMap[currentId];

  function answer(next: string) {
    setHistory(h => [...h, currentId]);
    setCurrentId(next);
  }

  function back() {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory(h => h.slice(0, -1));
    setCurrentId(prev);
  }

  function reset() {
    setHistory([]);
    setCurrentId("q1");
  }

  return (
    <div className="dtree">
      <div className="dtree-progress">
        Step {history.length + 1} of {current.type === "leaf" ? history.length + 1 : "?"}
        {history.length > 0 && (
          <button className="dtree-back" onClick={back}>← Back</button>
        )}
      </div>

      {current.type === "question" ? (
        <div className="dtree-question-card">
          <p className="dtree-q-text">{current.text}</p>
          <div className="dtree-btn-row">
            <button className="dtree-btn dtree-btn--yes" onClick={() => answer(current.yes)}>Yes</button>
            <button className="dtree-btn dtree-btn--no" onClick={() => answer(current.no)}>No</button>
          </div>
        </div>
      ) : (
        <div className="dtree-leaf" style={{ borderColor: current.color }}>
          <div className="dtree-leaf-badge" style={{ background: current.color }}>{current.label}</div>
          <p className="dtree-leaf-desc">{current.description}</p>
          <p className="dtree-leaf-example"><strong>Archyr example:</strong> {current.example}</p>
          <button className="dtree-reset" onClick={reset}>Start over</button>
        </div>
      )}
    </div>
  );
}
