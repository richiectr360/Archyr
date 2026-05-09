import { useState } from "react";

const MILESTONES = [
  {
    id: "day1",
    label: "Day 1",
    passBars: "Lexical F1 > 0.6 · Recall@10 > 0.70",
    measures: [
      "10 golden QA pairs per deal type (SaaS, marketplace, fintech) — hand-curated",
      "Lexical F1 on generated answers vs. expected",
      "Recall@10 on retrieval",
      "100% of memo drafts reviewed by a human before any partner sees them",
      "Audit log coverage: every mutating tool call logged",
    ],
    tooling: [
      "evaluation/metrics.py (F1, Recall@10)",
      "evaluation/data/golden.jsonl",
      "eval batch export",
    ],
  },
  {
    id: "day90",
    label: "Day 90",
    passBars: "Critic pass rate > 80% · Recall@10 > 0.80 · < 5% partner corrections",
    measures: [
      "50+ golden rows per sector (expanded from real deal feedback)",
      "Automated critic loop running on every memo draft (critic score exported)",
      "Human review rate drops to ~20% (80% auto-approved, flagged exceptions reviewed)",
      "Retrieval quality tracked via click-through (chunk quality scores)",
      "Prompt variant A/B results from first 3 monthly cycles",
    ],
    tooling: [
      "LangSmith traces (if enabled)",
      "Extended eval_run JSONL",
      "Chunk quality score table in Postgres",
    ],
  },
  {
    id: "day365",
    label: "Day 365",
    passBars: "LLM judge score > 4.0/5 on 85% of memos · no downward Recall@10 trend",
    measures: [
      "500+ golden rows across 3+ sectors with sector-specific rubrics",
      "LLM judge (Claude Sonnet rubric scorer) running on every memo",
      "Deal outcome correlation: memos rated high at diligence time compared to actual investment outcomes",
      "Retrieval drift detection: weekly eval score trend; alert if Recall@10 drops > 5pp from baseline",
      "Partner satisfaction survey (NPS-style, quarterly)",
    ],
    tooling: [
      "Claude rubric judge",
      "Grafana or Metabase dashboards on eval JSONL",
      "Deal outcome table linked to memo IDs",
    ],
  },
] as const;

export default function EvalTimeline() {
  const [selected, setSelected] = useState<string>("day1");
  const ms = MILESTONES.find(m => m.id === selected)!;

  return (
    <div className="eval-timeline">
      <div className="eval-timeline-track">
        {MILESTONES.map((m, i) => (
          <div key={m.id} className="eval-timeline-step">
            {i > 0 && <div className="eval-timeline-connector" />}
            <button
              className={`eval-timeline-node${selected === m.id ? " eval-timeline-node--active" : ""}`}
              onClick={() => setSelected(m.id)}
            >
              {m.label}
            </button>
          </div>
        ))}
      </div>

      <div className="eval-detail-card">
        <div className="eval-detail-header">
          <span className="eval-detail-milestone">{ms.label}</span>
          <span className="eval-pass-bar">{ms.passBars}</span>
        </div>
        <div className="eval-detail-body">
          <div>
            <p className="eval-section-label">What we measure</p>
            <ul className="eval-list">
              {ms.measures.map((m, i) => <li key={i}>{m}</li>)}
            </ul>
          </div>
          <div>
            <p className="eval-section-label">Tooling</p>
            <ul className="eval-list">
              {ms.tooling.map((t, i) => <li key={i}><code>{t}</code></li>)}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
