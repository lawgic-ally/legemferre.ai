"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Proposal } from "@/lib/proposals";

 

export default function StandardsCatalog({ proposals }: { proposals: Proposal[] }) {
  const proposalCategories = [...new Set(proposals.map((proposal) => proposal.category))];
  const stages = [...new Set(proposals.map((proposal) => proposal.stage))];
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All topics");
  const [stage, setStage] = useState("All stages");

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return proposals.filter((proposal) => {
      const matchesQuery =
        !normalized ||
        [proposal.reference, proposal.title, proposal.summary, proposal.category]
          .some((value) => value.toLowerCase().includes(normalized));
      const matchesCategory = category === "All topics" || proposal.category === category;
      const matchesStage = stage === "All stages" || proposal.stage === stage;
      return matchesQuery && matchesCategory && matchesStage;
    });
  }, [category, query, stage]);

  function clearFilters() {
    setQuery("");
    setCategory("All topics");
    setStage("All stages");
  }

  return (
    <div className="catalog-content">
      <div className="catalog-toolbar">
        <label className="search-field">
          <span className="sr-only">Search proposals</span>
          <span className="search-icon" aria-hidden="true">⌕</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title, topic, or reference"
          />
        </label>
        <label className="select-field">
          <span className="sr-only">Filter by topic</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option>All topics</option>
            {proposalCategories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label className="select-field">
          <span className="sr-only">Filter by stage</span>
          <select value={stage} onChange={(event) => setStage(event.target.value)}>
            <option>All stages</option>
            {stages.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
      </div>

      <div className="catalog-result-row" aria-live="polite">
        <span>{filtered.length} {filtered.length === 1 ? "proposal" : "proposals"}</span>
        <span>Voluntary proposals · adoption status shown per record</span>
      </div>

      {filtered.length ? (
        <div className="catalog-grid">
          {filtered.map((proposal) => (
            <article className="catalog-card" key={proposal.reference}>
              <div className="catalog-card-top">
                <span className="catalog-reference">{proposal.reference}</span>
                <span className="prototype-badge">{proposal.recordKind === "illustrative" ? "Illustrative example" : "Community proposal"}</span>
              </div>
              <p className="catalog-category">{proposal.category}</p>
              <h2><Link href={`/proposals/${proposal.slug}`}>{proposal.title}</Link></h2>
              <p className="catalog-summary">{proposal.summary}</p>
              <div className="catalog-card-bottom">
                <span className={`catalog-status stage-${proposal.stage.toLowerCase().replaceAll(" ", "-")}`}>
                  <i />{proposal.stage}
                </span>
                <Link className="catalog-open" href={`/proposals/${proposal.slug}`}>{proposal.recordKind === "illustrative" ? "Read concept" : "Read proposal"} <span aria-hidden="true">↗</span></Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="catalog-empty">
          <span aria-hidden="true">⌕</span>
          <h2>No proposals match those filters.</h2>
          <p>Try a different search or clear the selected filters.</p>
          <button type="button" className="clear-filters" onClick={clearFilters}>Clear filters</button>
        </div>
      )}
    </div>
  );
}
