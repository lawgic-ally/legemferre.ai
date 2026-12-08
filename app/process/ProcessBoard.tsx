"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

const columns = [
  { id: "submit", title: "Submit & triage", number: "01—02", detail: "Scope, evidence, and process-fit check" },
  { id: "discuss", title: "Open discussion", number: "03", detail: "Comments, objections, author responses" },
  { id: "review", title: "Expert review", number: "04—05", detail: "Independent reports and ballot readiness" },
  { id: "decide", title: "Decision & release", number: "06—07", detail: "Human vote, versioned publication" },
];

const records = [
  { slug: "incident-reporting-for-ai-systems", ref: "LF-P-001", title: "Incident reporting for deployed AI systems", area: "Safety practice", stage: "submit", status: "Illustrative concept", description: "A proposed baseline for recording, escalating, and learning from material AI incidents.", signal: "Define scope, evidence model, and affected groups" },
  { slug: "meaningful-notice-high-impact-decisions", ref: "LF-P-002", title: "Meaningful notice in high-impact decisions", area: "Human agency", stage: "discuss", status: "Illustrative discussion", description: "What people should be told when an AI system materially shapes a consequential decision.", signal: "Resolve scope and record material objections" },
  { slug: "secure-ai-agent-deployment", ref: "LF-P-003", title: "Secure release practices for AI agents", area: "Security", stage: "review", status: "Illustrative expert review", description: "Controls for testing permissions, tool access, and rollback before deployment.", signal: "Threat model · reviewer conflicts · feasibility" },
  { slug: "agent-identity-operator-accountability", ref: "LF-P-004", title: "Agent identity and operator accountability", area: "Accountability", stage: "submit", status: "Illustrative concept", description: "A discussion concept for exposing agent version, operator, tool scope, and principle commitment history.", signal: "Define agent identity, operator role, and intended scope" },
];

export default function ProcessBoard() {
  const [query, setQuery] = useState("");
  const [activeStage, setActiveStage] = useState("all");
  const filtered = useMemo(() => records.filter((record) => {
    const matchesText = `${record.title} ${record.area} ${record.description}`.toLowerCase().includes(query.toLowerCase());
    return matchesText && (activeStage === "all" || record.stage === activeStage);
  }), [query, activeStage]);

  return <main className="process-board-page">
    <div className="process-board-heading">
      <div>
        <div className="section-label"><span>GOVERNANCE / WORKFLOW</span> PUBLIC RECORD</div>
        <h1>Follow the work<br /><em>from idea to release.</em></h1>
        <p>Every proposal has a visible stage, a clear next gate, and a record of what must happen before it moves forward.</p>
      </div>
      <Link href="/governance" className="process-board-rules-link">Read the governance draft ↗</Link>
    </div>
    <div className="process-board-warning"><span>i</span><p><strong>Illustrative workflow.</strong> These examples demonstrate the proposed process. There are no live proposals, ballots, or adopted standards here.</p></div>
    <div className="process-board-toolbar">
      <label><span>⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search proposal records" aria-label="Search proposal records" /></label>
      <div className="process-board-filter" aria-label="Filter by stage">
        <button aria-pressed={activeStage === "all"} onClick={() => setActiveStage("all")}>All stages</button>
        {columns.map((column) => <button key={column.id} aria-pressed={activeStage === column.id} onClick={() => setActiveStage(column.id)}>{column.title}</button>)}
      </div>
    </div>
    <div className="process-board-columns">
      {columns.map((column) => <section className={`process-board-column ${activeStage !== "all" && activeStage !== column.id ? "is-muted" : ""}`} key={column.id}>
        <header><span>{column.number}</span><h2>{column.title}</h2><p>{column.detail}</p></header>
        {filtered.filter((record) => record.stage === column.id).map((record) => <article className="process-record" key={record.ref}>
          <div className="process-record-top"><span>{record.ref}</span><span className="process-record-dot" /></div>
          <div className="governance-card-index">{record.area}</div>
          <h3><Link href={`/proposals/${record.slug}`}>{record.title}</Link></h3>
          <p>{record.description}</p>
          <div className="process-record-gate"><span>NEXT GATE</span><p>{record.signal}</p></div>
          <footer><span>{record.status}</span><Link href={`/proposals/${record.slug}`}>Open record ↗</Link></footer>
        </article>)}
      </section>)}
    </div>
    <section className="process-gates" aria-labelledby="process-gates-title">
      <div><div className="section-label"><span>THE GUARANTEES</span> BEFORE A STANDARD MOVES</div><h2 id="process-gates-title">No silent jumps.<br /><em>No surprise votes.</em></h2></div>
      <div className="process-gates-list">
        <article><span>01</span><p><strong>Before discussion closes:</strong> substantive objections receive a visible response or remain explicitly unresolved.</p></article>
        <article><span>02</span><p><strong>Before a ballot opens:</strong> final text, electorate, timetable, quorum, threshold, and ballot wording are public and locked.</p></article>
        <article><span>03</span><p><strong>Before release:</strong> the tally, decision rationale, version, implementation notes, and review date are published together.</p></article>
      </div>
    </section>
  </main>;
}
