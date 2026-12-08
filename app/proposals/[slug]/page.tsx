import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getProposal, proposals } from "@/lib/proposals";

export function generateStaticParams() {
  return proposals.map((proposal) => ({ slug: proposal.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const proposal = getProposal(slug);
  return {
    title: proposal ? `${proposal.title} — Legem Ferre` : "Proposal — Legem Ferre",
    description: proposal?.summary,
  };
}

export default async function ProposalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const proposal = getProposal(slug);
  if (!proposal) notFound();

  return (
    <>
      <SiteHeader />
      <main className="subpage-main proposal-page">
        <div className="proposal-breadcrumbs">
          <Link href="/">Home</Link><span>/</span>
          <Link href="/standards">Standards</Link><span>/</span>
          <span>{proposal.reference}</span>
        </div>
        <nav className="proposal-record-nav" aria-label="On this proposal record">
          <a href="#overview">Overview</a><a href="#scope">Scope</a><a href="#requirements">Requirements</a><a href="#questions">Open questions</a><a href="#evidence">Evidence</a><a href="#discussion">Discussion</a><a href="#review">Review</a><a href="#stage-history">Stage history</a><a href="#history">Revision history</a>
        </nav>
        <div className="proposal-detail-grid">
          <article className="proposal-document" id="overview">
            <div className="detail-eyebrow">
              <span className="prototype-badge">Illustrative concept</span>
              <span>{proposal.reference}</span>
            </div>
            <p className="catalog-category">{proposal.category}</p>
            <h1>{proposal.title}</h1>
            <p className="detail-summary">{proposal.summary}</p>
            <div className="detail-facts">
              <div><span>Current stage</span><strong>{proposal.stage}</strong></div>
              <div><span>Version</span><strong>Concept v{proposal.version}</strong></div>
              <div><span>Updated</span><strong>{proposal.updated}</strong></div>
            </div>
            <div className="document-section" id="problem">
              <div className="doc-section-index">01</div>
              <div><h2>The problem</h2><p>{proposal.problem}</p></div>
            </div>
            <div className="document-section" id="direction">
              <div className="doc-section-index">02</div>
              <div><h2>Possible direction</h2><p>{proposal.direction}</p></div>
            </div>
            <div className="document-section" id="scope">
              <div className="doc-section-index">03</div>
              <div><h2>Scope and limitations</h2><p>This concept has not yet defined its intended sectors, deployment contexts, exclusions, or evidence limitations. These should be made explicit in a submitted revision before formal review.</p></div>
            </div>
            <div className="document-section" id="requirements">
              <div className="doc-section-index">04</div>
              <div>
                <h2>Illustrative requirements</h2>
                <p className="section-intro">These are discussion prompts, not adopted obligations.</p>
                <ol className="requirement-list">
                  {proposal.requirements.map((requirement, index) => (
                    <li key={requirement}><span>{String(index + 1).padStart(2, "0")}</span>{requirement}</li>
                  ))}
                </ol>
              </div>
            </div>
            <div className="document-section" id="questions">
              <div className="doc-section-index">05</div>
              <div>
                <h2>Questions to resolve</h2>
                <ul className="question-list">
                  {proposal.questions.map((question) => <li key={question}>{question}</li>)}
                </ul>
              </div>
            </div>
            <div className="document-section" id="evidence">
              <div className="doc-section-index">06</div>
              <div>
                <h2>Evidence and sources</h2>
                <p className="section-intro">A real proposal should cite primary sources, explain how evidence was gathered, and distinguish verified facts from assumptions.</p>
                <div className="record-empty-state"><strong>No evidence attached</strong><span>This concept has no source bundle yet. Links, publication dates, relevant extracts, and limitations will be recorded here.</span></div>
              </div>
            </div>
            <div className="document-section" id="discussion">
              <div className="doc-section-index">07</div>
              <div>
                <h2>Discussion and objections</h2>
                <p className="section-intro">Substantive objections should remain visible until answered, withdrawn, or explicitly carried forward.</p>
                <div className="record-empty-state"><strong>No community discussion</strong><span>Comments, evidence submissions, author responses, and an objection-response matrix will appear here when participation is enabled.</span></div>
              </div>
            </div>
            <div className="document-section" id="review">
              <div className="doc-section-index">08</div>
              <div>
                <h2>Independent review</h2>
                <p className="section-intro">Reviewers should publish their relevant expertise, affiliations, conflicts, findings, and limitations.</p>
                <div className="record-empty-state"><strong>No review reports</strong><span>No reviewer has assessed this illustrative concept.</span></div>
              </div>
            </div>
            <div className="document-section stage-history-section" id="stage-history">
              <div className="doc-section-index">09</div>
              <div><h2>Stage history</h2><p className="section-intro">The stage label above is illustrative fixture data. There are no recorded community transitions for this concept.</p><div className="record-empty-state"><strong>No stage events recorded</strong><span>When the workflow is live, each transition will show who initiated it, the rule version, required checklist, and reason.</span></div></div>
            </div>
            <div className="document-section revision-section" id="history">
              <div className="doc-section-index">10</div>
              <div>
                <h2>Revision record</h2>
                <div className="revision-row"><span className="revision-dot" /><div><strong>Concept v{proposal.version}</strong><p>Seeded as an illustrative example for product discussion.</p></div><time>{proposal.updated}</time></div>
                <p className="revision-note">There is no community vote or adoption record for this concept.</p>
              </div>
            </div>
          </article>
          <aside className="proposal-aside">
            <div className="aside-card">
              <div className="aside-card-label">STATUS IN THIS PROTOTYPE</div>
              <span className={`catalog-status stage-${proposal.stage.toLowerCase().replaceAll(" ", "-")}`}><i />{proposal.stage}</span>
              <p>This label demonstrates a possible workflow state. It does not represent a real review or community decision.</p>
            </div>
            <div className="aside-card">
              <div className="aside-card-label">NEXT PROCESS GATE</div>
              <p>{proposal.stage === "Draft concept" ? "Define scope, evidence, and process-fit before opening public discussion." : proposal.stage === "Discussion" ? "Record material objections and responses before independent review." : "Publish independent reports and responses before ballot preparation."}</p>
              <p className="aside-muted">No stage transition occurs automatically.</p>
            </div>
            <div className="aside-card">
              <div className="aside-card-label">SCOPE</div>
              <p>{proposal.category}</p>
              <p className="aside-muted">No jurisdiction, sector, or implementation claim has been finalized.</p>
            </div>
            <div className="aside-card aside-guardrail">
              <span aria-hidden="true">↳</span>
              <p>Legem Ferre publishes voluntary community standards. This prototype does not create law, legal advice, or a compliance certification.</p>
            </div>
            <Link className="aside-back-link" href="/standards">← Back to catalogue</Link>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
