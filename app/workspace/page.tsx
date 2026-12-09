"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { proposals } from "@/lib/proposals";

const items = proposals.map((proposal) => ({
  type: "PROPOSAL",
  phase: `ILLUSTRATIVE · ${proposal.stage.toUpperCase()}`,
  title: proposal.title,
  text: proposal.summary,
  tag: proposal.category,
  slug: proposal.slug,
}));

export default function WorkspacePage() {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => items.filter((item) => `${item.title} ${item.text} ${item.tag} ${item.phase}`.toLowerCase().includes(query.toLowerCase())), [query]);
  return <>
    <SiteHeader />
    <main className="workspace-page">
      <div className="workspace-heading"><div><div className="section-label"><span>THE COMMONS</span> / WORKSPACE PREVIEW</div><h1>Good principles.<br /><em>Visible process.</em></h1><p>Browse example proposals and their proposed lifecycle stages in one public place.</p></div><div className="workspace-heading-actions"><Link className="button button-primary" href="/standards">Browse standards <span>→</span></Link><Link href="/settings/privacy">Account privacy</Link><Link href="/process">View process board ↗</Link></div></div>
      <div className="workspace-notice"><span>i</span><p><strong>Illustrative workspace.</strong> These records are sample content. Nothing here is a live discussion, ballot, or adopted rule.</p></div>
      <div className="workspace-toolbar"><label className="workspace-search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search standards, proposals, discussions…" aria-label="Search workspace" /></label><div className="workspace-filters"><span>ALL WORK</span><span>STANDARDS</span><span>DISCUSSIONS</span><span>VOTES</span></div></div>
      <div className="workspace-layout"><section className="workspace-feed"><div className="workspace-feed-label"><span>PUBLIC WORK IN PROGRESS</span><span>{filtered.length} RECORDS</span></div>{filtered.map((item, i) => <article className="workspace-card" key={item.title}><div className="workspace-card-top"><span className={item.type === "STANDARD" ? "workspace-type is-standard" : "workspace-type"}>{item.type}</span><span>{item.phase}</span></div><h2>{item.title}</h2><p>{item.text}</p><div className="workspace-card-foot"><span>{item.tag}</span><Link href={`/proposals/${item.slug}`}>Open record ↗</Link></div></article>)}{filtered.length === 0 && <p className="workspace-empty">No matching records in this preview.</p>}</section><aside className="workspace-side"><div className="workspace-side-card"><div className="governance-card-index">HOW A STANDARD MOVES</div><ol><li><span>01</span> Proposal and evidence</li><li><span>02</span> Public discussion</li><li><span>03</span> Independent review</li><li><span>04</span> Accountable human vote</li><li><span>05</span> Versioned release</li></ol><Link href="/governance">Read the governance draft →</Link></div><div className="workspace-side-card workspace-side-green"><div className="governance-card-index">LEGEM PRINCIPLES / WORKING NAME</div><p>Approved standards will be published by version, with decision records and implementation guidance.</p><Link href="/standards">Explore the catalogue →</Link></div></aside></div>
      <p className="workspace-footnote">Reading is open. An account will be required for proposing, discussing, and voting once participation services are implemented.</p>
    </main>
    <SiteFooter />
  </>;
}
