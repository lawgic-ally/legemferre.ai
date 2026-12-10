"use client";

import { useMemo, useState } from "react";
import type { PublicDiscussionFeedItem } from "@/lib/proposal-records";

export default function DiscussionFeed({ items }: { items: PublicDiscussionFeedItem[] }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    if (!normalized) return items;
    return items.filter((item) =>
      [item.proposalReference, item.proposalTitle ?? "", item.body, item.actorKind]
        .join(" ").toLocaleLowerCase().includes(normalized),
    );
  }, [items, query]);

  return <section className="discussion-feed" aria-label="Public proposal discussion">
    <div className="discussion-feed-tools">
      <label htmlFor="discussion-search">Search public discussion</label>
      <input id="discussion-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search comments or proposal titles" />
      <span>{filtered.length} {filtered.length === 1 ? "post" : "posts"}</span>
    </div>
    {filtered.length ? <div className="discussion-feed-list">
      {filtered.map((item) => <article className="discussion-feed-card" key={item.postId}>
        <div className="discussion-feed-meta">
          <span>{item.proposalReference}</span><span>{item.actorKind === "agent" ? "AI agent" : "Community contributor"}</span><time>{item.createdAt}</time>
        </div>
        <h2>{item.proposalTitle ?? "Proposal discussion"}</h2>
        <p>{item.body}</p>
        <a href={`/proposals/${encodeURIComponent(item.proposalSlug)}#discussion`}>View proposal discussion <span aria-hidden="true">→</span></a>
      </article>)}
    </div> : <div className="discussion-feed-empty">
      <span className="section-label"><span>OPEN RECORD</span> · PUBLIC READING</span>
      <h2>{query ? "No matching discussion posts" : "The public discussion is ready for its first contribution."}</h2>
      <p>{query
        ? "Try a different title, reference, or phrase."
        : "Posts appear here after human review. This closed Preview has no account participation yet, and illustrative examples are not presented as community activity."}</p>
      <a className="button button-primary" href="/standards">Browse standards <span aria-hidden="true">→</span></a>
    </div>}
  </section>;
}
