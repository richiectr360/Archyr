import { useState } from "react";

const FRAMEWORKS = [
  {
    id: "langgraph",
    label: "LangGraph",
    tag: "✓ chosen",
    strength: "Graph-native conditional routing; persistent thread checkpoints; streaming-compatible node execution. All three without hand-rolling the state machine.",
    breaks: "Context pressure in very long workflows — need summary nodes to prevent state bloat. Debugging multi-hop failures requires LangSmith; bare tracing is cryptic.",
    upgrade: "Add PostgresSaver for distributed checkpoints; swap subgraphs without touching supervisor logic.",
  },
  {
    id: "claude-sdk",
    label: "Claude Agent SDK",
    tag: null,
    strength: "First-class Anthropic tool use; built-in computer use; clean Python API.",
    breaks: "No native graph persistence. Multi-day workflows require rebuilding checkpointing from scratch. No conditional branching primitive — you implement it in application code.",
    upgrade: "Pair with a custom state store; viable for simpler pipelines.",
  },
  {
    id: "pydantic",
    label: "Pydantic AI",
    tag: null,
    strength: "Excellent structured output validation; typed agent results; integrates with any LLM provider.",
    breaks: "No graph flow primitive — agent-per-call model, not a pipeline orchestrator. Fan-out/fan-in and supervisor patterns require hand-rolling.",
    upgrade: "Use as the output-validation layer inside LangGraph nodes — not as the harness itself.",
  },
  {
    id: "crewai",
    label: "CrewAI",
    tag: null,
    strength: "High-level crew/role/task abstraction; quick prototyping.",
    breaks: "Opinionated task model fights structured JSON output. \"Crew\" abstraction adds indirection that makes debugging hard. Not production-ready for custom routing logic.",
    upgrade: "Suitable for green-field demo, not a domain-specific CRM core.",
  },
  {
    id: "mastra",
    label: "Mastra",
    tag: null,
    strength: "TypeScript-native; good DX for TS teams; built-in tool registry.",
    breaks: "Python ecosystem (LangChain, pgvector, Supabase SDKs) is richer for data-heavy workloads. Cross-language boundary adds ops complexity.",
    upgrade: "Viable if team is TS-first. Not chosen here because Python data stack wins.",
  },
  {
    id: "swarm",
    label: "OpenAI Swarm",
    tag: null,
    strength: "Minimal; educational; shows the handoff pattern clearly.",
    breaks: "Explicitly not for production. No persistence, no checkpointing, no conditional edges beyond function returns. Research artifact, not a harness.",
    upgrade: "N/A — use for learning the pattern, not building Archyr.",
  },
  {
    id: "meta",
    label: "Meta-harnesses",
    tag: null,
    strength: "Superpowers enforces a workflow loop via skills; Archon generates agent teams from domain specs; ECC is an evaluation-centric coordinator. Each targets a specific orchestration gap.",
    breaks: "All are at varying maturity. Skill enforcement is valuable as a discipline layer on top of LangGraph, not a replacement.",
    upgrade: "Adopt Superpowers-style SKILL.md progressive disclosure as a convention on top of LangGraph — not as the harness itself.",
  },
  {
    id: "handrolled",
    label: "Hand-rolled",
    tag: null,
    strength: "No framework overhead; full control.",
    breaks: "Re-invents checkpointing, streaming, conditional edges, retry logic. A 2-person team cannot maintain this and ship features simultaneously.",
    upgrade: "N/A for MVP.",
  },
] as const;

export default function FrameworkComparison() {
  const [selected, setSelected] = useState<string>("langgraph");
  const fw = FRAMEWORKS.find(f => f.id === selected)!;

  return (
    <div className="fw-comparison">
      <div className="fw-chips">
        {FRAMEWORKS.map(f => (
          <button
            key={f.id}
            className={`fw-chip${selected === f.id ? " fw-chip--active" : ""}${f.id === "langgraph" ? " fw-chip--chosen" : ""}`}
            onClick={() => setSelected(f.id)}
          >
            {f.label}
            {f.tag && <span className="fw-chip-tag">{f.tag}</span>}
          </button>
        ))}
      </div>
      <div className="fw-detail">
        <h4 className="fw-detail-title">
          {fw.label}
          {fw.tag && <span className="fw-chosen-badge">{fw.tag}</span>}
        </h4>
        <dl className="fw-dl">
          <dt>Strength</dt>
          <dd>{fw.strength}</dd>
          <dt>Breaks under…</dt>
          <dd>{fw.breaks}</dd>
          <dt>Upgrade path</dt>
          <dd>{fw.upgrade}</dd>
        </dl>
      </div>
    </div>
  );
}
