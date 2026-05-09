import type { ReactNode } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import { MermaidBlock } from "./MermaidBlock";
import { diagramLetteredMap, diagramSystemContext } from "./diagrams";
import Section1AgentHarness from "./pages/Section1AgentHarness";
import Section2DataLayer from "./pages/Section2DataLayer";
import Section3Memory from "./pages/Section3Memory";
import Section4SpeedCost from "./pages/Section4SpeedCost";
import Section5EvalTrust from "./pages/Section5EvalTrust";
import Section6Skepticism from "./pages/Section6Skepticism";

function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="layout">
      <aside className="nav">
        <h1>Archyr</h1>
        <nav>
          <Link to="/">Overview</Link>
          <Link to="/section/1">1 · Agent harness</Link>
          <Link to="/section/2">2 · Data layer</Link>
          <Link to="/section/3">3 · Memory &amp; learning</Link>
          <Link to="/section/4">4 · Speed / cost / accuracy</Link>
          <Link to="/section/5">5 · Trust &amp; eval</Link>
          <Link to="/section/6">6 · Skepticism</Link>
        </nav>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}

function Home() {
  return (
    <article className="prose">
      <h2>Architecture decision guide</h2>
      <div className="answer-card">
        <p className="answer-label">One-line thesis</p>
        <p>
          Build Archyr as an eval-driven diligence intelligence layer: LangGraph for
          inspectable workflows, Supabase Postgres + pgvector for one operational data
          plane, and explicit trust gates so every memo claim can be traced back to source
          evidence.
        </p>
      </div>
      <p>
        Frozen spine: <strong>FastAPI</strong> + <strong>LangGraph</strong> +{" "}
        <strong>Supabase (Postgres + pgvector)</strong> + <strong>React (Vite)</strong>.
      </p>
      <p>
        Six sections map 1:1 to the six architectural decisions in the take-home. Use the
        sections for diagrams A–F, framework comparisons, budget envelopes, FMA vocabulary,
        and evaluation hooks. The diagrams are organized around the PDF prompts: raw VC deal
        materials in, diligence outputs out, and cross-deal learning over time.
      </p>

      <h3>Archyr intelligence layer — system context</h3>
      <div className="diagram-callout">
        <p>
          <strong>PDF question answered:</strong> System context across the assignment.
        </p>
        <p>
          <strong>Architecture claim:</strong> Archyr's intelligence layer is a loop:
          mixed diligence materials become a queryable knowledge base, agent workflows
          produce diligence outputs, and evaluation signals improve retrieval, prompts,
          skills, and routers without retraining a foundation model.
        </p>
        <p>
          <strong>Why it matters for Archyr:</strong> The second SaaS company should be
          faster and sharper than the first because the system remembers facts, citations,
          partner feedback, and retrieval failures across deals.
        </p>
      </div>
      <MermaidBlock chart={diagramSystemContext} />
      <p className="work-footnote">
        Diagram convention: numbered nodes show the primary review path; dotted arrows show
        optional escalations or approved learning updates; terminal nodes name concrete
        Archyr outputs such as cited answers, memo sections, tracker fields, and eval logs.
      </p>

      <h3>Diagram guide — what answers each PDF prompt</h3>
      <p>
        The lettered diagrams are not execution order; they are the visual proof layer for
        the six take-home decision areas. Each section leads with the decision, then shows
        the diagram, tradeoffs, failure modes, and trust controls that justify it.
      </p>
      <MermaidBlock chart={diagramLetteredMap} />

      <h3>Where the work shows up</h3>
      <table className="work-table">
        <thead>
          <tr>
            <th>PDF decision area</th>
            <th>Where to review it</th>
            <th>Primary visual answer</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>System context</td>
            <td>Overview</td>
            <td>Archyr intelligence-layer loop</td>
          </tr>
          <tr>
            <td>Agent harness and orchestration</td>
            <td>§1</td>
            <td>Diagram A + Diagram E</td>
          </tr>
          <tr>
            <td>Multi-database backend and data layer</td>
            <td>§2</td>
            <td>Diagram C + data plane + entity resolution</td>
          </tr>
          <tr>
            <td>Memory and self-learning</td>
            <td>§3</td>
            <td>Memory architecture + learning loop</td>
          </tr>
          <tr>
            <td>Speed, accuracy, and cost</td>
            <td>§4</td>
            <td>Budget table + Diagram B + Diagram F</td>
          </tr>
          <tr>
            <td>Evaluation and trust</td>
            <td>§5</td>
            <td>Eval gates + Diagram D + observability</td>
          </tr>
          <tr>
            <td>Skepticism</td>
            <td>§6</td>
            <td>Recursive-chain contrast diagram</td>
          </tr>
        </tbody>
      </table>
      <p className="work-footnote">
        Optional infra (Redis, LiteLLM, LangSmith, Postgres checkpoints, Supabase Storage,
        guardrails) is implemented server-side — enable via flags in{" "}
        <code>backend/.env.example</code>.
      </p>

    </article>
  );
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/section/1" element={<Section1AgentHarness />} />
        <Route path="/section/2" element={<Section2DataLayer />} />
        <Route path="/section/3" element={<Section3Memory />} />
        <Route path="/section/4" element={<Section4SpeedCost />} />
        <Route path="/section/5" element={<Section5EvalTrust />} />
        <Route path="/section/6" element={<Section6Skepticism />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
