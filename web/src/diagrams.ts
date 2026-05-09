/** Mermaid source strings for the architecture narrative (diagrams A-F + supporting charts). */

export const diagramSystemContext = `flowchart LR
  subgraph sourcesLane ["1. Deal material sources"]
    decks["Decks and memos"]
    exports["Financial exports"]
    emails["Founder emails and transcripts"]
    urls["Public URLs"]
  end
  subgraph ingestLane ["2. Ingest and normalize"]
    classify["MIME and source router"]
    extract["Extract text, tables, metadata"]
    resolve["Resolve entities and aliases"]
  end
  subgraph memoryLane ["3. Queryable knowledge base"]
    chunks["Chunks and embeddings"]
    facts["Facts, metrics, temporal validity"]
    artifacts["Raw artifacts and citations"]
  end
  subgraph intelligenceLane ["4. Agent intelligence layer"]
    supervisor["LangGraph supervisor"]
    qa["Private-deal QA"]
    research["Web research bundle"]
    memo["Memo synthesis"]
  end
  subgraph outputLane ["5. Diligence outputs"]
    answer["Cited partner answer"]
    memoOutput["Memo section"]
    tracker["Tracker fields and data requests"]
  end
  subgraph learningLane ["6. Eval feedback loop"]
    labels["Partner labels and critic scores"]
    improvements["Retrieval, prompts, routers, skills"]
  end
  decks --> classify
  exports --> classify
  emails --> classify
  urls --> classify
  classify --> extract --> resolve
  resolve --> chunks
  resolve --> facts
  extract --> artifacts
  chunks --> supervisor
  facts --> supervisor
  artifacts --> supervisor
  supervisor --> qa
  supervisor --> research
  supervisor --> memo
  qa --> answer
  research --> memoOutput
  memo --> memoOutput
  memo --> tracker
  answer --> labels
  memoOutput --> labels
  tracker --> labels
  labels --> improvements
  improvements -.->|"approved updates"| chunks
  improvements -.->|"approved updates"| supervisor`;

export const diagramLetteredMap = `flowchart LR
  overview["PDF asks: design an AI architecture for VC diligence"]
  diagramA["A · Q1: LangGraph harness and bounded reviewer loop"]
  diagramB["B · Q4/Q5: fast grounded private-deal QA"]
  diagramC["C · Q2: raw deal materials to queryable knowledge"]
  diagramD["D · Q5: public-web claims become auditable bundles"]
  diagramE["E · Q1: fan-out research, fan-in evidence bundle"]
  diagramF["F · Q4: model tiering, cache, budget circuit breaker"]
  overview --> diagramA
  overview --> diagramB
  overview --> diagramC
  overview --> diagramD
  overview --> diagramE
  overview --> diagramF`;

export const diagramSupervisor = `flowchart TB
  subgraph sup ["SupervisorGraph"]
    entry["1. Deal diligence request"]
    routeNode["2. route_intent"]
    ingestSG["3A. Ingest raw materials"]
    qaSG["3B. PrivateDealQA answer"]
    webSG["3C. WebResearch source bundle"]
    memoSG["4. Memo draft producer"]
    critic{"5. Evidence and rubric critic"}
    humanGate["6. Partner or analyst review gate"]
    outputs["7. Cited memo section or partner answer"]
    audit["Trace, citation, and eval log"]
    entry --> routeNode
    routeNode --> ingestSG
    routeNode --> qaSG
    routeNode --> webSG
    routeNode --> memoSG
    ingestSG --> audit
    qaSG --> critic
    webSG --> memoSG
    memoSG --> critic
    critic -.->|"optional: needs more evidence"| webSG
    critic -->|"passes"| humanGate
    humanGate --> outputs
    outputs --> audit
  end`;

export const diagramQA = `flowchart TB
  subgraph qa ["PrivateDealQA"]
    q0["1. Partner asks ad-hoc question"]
    q1["2. Rewrite query with deal context"]
    q2["3. retrieve_hybrid over chunks, facts, aliases"]
    q3["4. Generate answer with chunk citations"]
    q4{"5. Enough grounded evidence?"}
    q5["Optional: widen query once"]
    qx["6. Stream cited answer"]
    qlog["7. Log citations, confidence, feedback"]
    q0 --> q1 --> q2 --> q3 --> q4
    q4 -.->|"weak evidence"| q5 -.-> q2
    q4 -->|"grounded"| qx --> qlog
  end`;

export const diagramIngest = `flowchart TB
  subgraph ingest ["IngestPipeline"]
    rawInputs["1. Decks, exports, emails, transcripts, URLs"]
    classify["2. Classify input type"]
    extract["3. Extract text, tables, metadata"]
    storeBlob["4A. Store raw artifact"]
    chunkEmbed["4B. Chunk and embed"]
    resolveEntities["5. Resolve entities and aliases"]
    upsert["6. Upsert chunks, entities, facts"]
    outputs["7A. Data requests, revenue classes, unit economics"]
    retrieve["7B. retrieve_hybrid surface for agents"]
    audit["7C. Citation and lineage trail"]
    rawInputs --> classify --> extract
    extract --> storeBlob
    extract --> chunkEmbed --> resolveEntities --> upsert
    upsert --> outputs
    upsert --> retrieve
    storeBlob --> audit
    upsert --> audit
  end`;

export const diagramWeb = `flowchart TB
  subgraph web ["WebResearch"]
    w0["1. Memo claim needs external support"]
    w1["2. Generate grounding queries"]
    w2["3. Fetch public sources in parallel"]
    w3["4. Deduplicate sources and quote evidence"]
    w4["5. Attach auditable source bundle"]
    wy["6. Memo can cite public context"]
    w0 --> w1 --> w2 --> w3 --> w4 --> wy
  end`;

/** Diagram E — parallel workers fan-out / fan-in (quoted subgraph title avoids parse edge cases). */
export const diagramDispatch = `flowchart TB
  subgraph disp ["Dispatcher · fan-out / fan-in"]
    direction TB
    d0["1. Research multiple diligence angles"]
    subgraph workers ["Workers"]
      direction LR
      d1a["2A. Market map worker"]
      d1b["2B. Competitive landscape worker"]
      d1c["2C. Customer signal worker"]
    end
    d2["3. Aggregate evidence bundle"]
    d3["4. Return one auditable context"]
    d0 --> d1a
    d0 --> d1b
    d0 --> d1c
    d1a --> d2
    d1b --> d2
    d1c --> d2
    d2 --> d3
  end`;

/** Diagram F — gateway tiers (TB layout reads reliably in narrow content column). */
export const diagramGateway = `flowchart TB
  subgraph gw ["LLM gateway"]
    direction TB
    workflow["1. Workflow type and risk"]
    cheapTier["2A. Haiku: classify, extract, pre-screen"]
    balancedTier["2B. Sonnet: QA, scoring, memo draft"]
    premiumTier["Optional 2C. Opus: high-stakes contradiction"]
    cache["3. Prompt cache and exact cache"]
    breaker["4. Budget cap and circuit breaker"]
    result["5. Answer, memo, score, or failed-safe response"]
    costLog["6. Cost and quality log"]
    workflow --> cheapTier
    workflow --> balancedTier
    balancedTier -.->|"critic flags risk"| premiumTier
    cheapTier --> cache
    balancedTier --> cache
    premiumTier --> breaker
    cache --> breaker
    breaker --> result --> costLog
  end`;

export const diagramDataPlane = `flowchart TB
  subgraph data ["Data plane"]
    agents["Agents call retrieve_hybrid"]
    pg["Postgres: companies, deals, chunks, facts"]
    search["pgvector + full-text search"]
    blobs["Object storage: raw PDFs, CSVs, emails"]
    relationshipLayer["Relationships table now; graph DB later if traversal depth grows"]
    agents --> pg
    pg --> search
    pg --> blobs
    pg --> relationshipLayer
  end`;

export const diagramObservability = `flowchart TB
  subgraph obs ["Trust path — runtime"]
    traces["LangSmith / request traces"]
    citations["Chunk citation coverage"]
    audit["Mutating tool audit log"]
    jsonl["Eval JSONL export"]
    failures["Failure mode catalog"]
    review["Partner review dashboard"]
    traces --> review
    citations --> review
    audit --> review
    jsonl --> failures
    failures --> review
  end`;

export const diagramEntityResolution = `flowchart TB
  subgraph er ["Entity Resolution — Lumenflow example"]
    direction TB
    deckName["Deck: Lumenflow"]
    emailName["Email signature: Lumenflow Inc."]
    webDomain["Web: lumenflow.io"]
    normalize["Normalize names and domains"]
    candidate["Candidate entity: lumenflow"]
    discriminator["Domain and source confidence check"]
    merge["Merge into canonical company"]
    review["Human review for ambiguous matches"]
    deckName --> normalize
    emailName --> normalize
    webDomain --> normalize
    normalize --> candidate
    candidate --> discriminator
    discriminator -->|"high confidence"| merge
    discriminator -->|"ambiguous"| review
  end`;

export const diagramMemoryArchitecture = `flowchart TB
  subgraph mem ["Memory architecture — three-layer store"]
    direction TB
    dealOne["First SaaS diligence"]
    working["Working memory: active LangGraph thread"]
    episodic["Episodic memory: per-deal chunks and artifacts"]
    semantic["Semantic memory: cross-deal entities and facts"]
    dealTwo["Second SaaS diligence"]
    dealOne --> working
    working --> episodic
    episodic --> semantic
    semantic --> dealTwo
  end`;

export const diagramSelfLearningLoop = `flowchart LR
  subgraph loop ["Self-learning loop — signals and cadences"]
    direction TB
    dealOne["First SaaS diligence"]
    signals["Labels, critic scores, click-through, partner feedback"]
    memoryStore["Versioned memory: chunks, entities, facts"]
    improvementQueue["Prompt, retrieval, router, skill updates"]
    approvalGate["Engineer / partner approval gate"]
    dealTwo["Second SaaS diligence"]
    dealOne --> signals
    signals --> memoryStore
    memoryStore --> improvementQueue
    improvementQueue --> approvalGate
    approvalGate --> dealTwo
    memoryStore --> dealTwo
  end`;

export const diagramEvalGates = `flowchart TB
  subgraph gates ["Eval gates — hard vs soft"]
    direction TB
    output["Candidate memo / answer"]
    citationCheck{"Citations grounded?"}
    metricCheck{"ARR, GMV, churn, CAC grounded?"}
    rubricCheck{"VC rubric passes?"}
    partnerReview["Partner spot-check / review queue"]
    ship["Ship with confidence"]
    block["Block output"]
    flag["Flag for review"]
    output --> citationCheck
    citationCheck -->|"no"| block
    citationCheck -->|"yes"| metricCheck
    metricCheck -->|"no"| flag
    metricCheck -->|"yes"| rubricCheck
    rubricCheck -->|"weak"| partnerReview
    rubricCheck -->|"strong"| ship
    partnerReview --> ship
  end`;

export const diagramSkepticismContrast = `flowchart TB
  subgraph badPattern ["Overhyped pattern"]
    deepA["Supervisor"]
    deepB["Subagent"]
    deepC["Reviewer agent"]
    deepD["Corrector agent"]
    deepA --> deepB --> deepC --> deepD
  end
  subgraph preferredPattern ["Preferred Archyr pattern"]
    flatA["Route once"]
    flatB["Run focused subgraph"]
    flatC["Critic check"]
    flatD["Human gate"]
    flatA --> flatB --> flatC --> flatD
  end`;
