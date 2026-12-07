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
        <div className="proposal-detail-grid">
          <article className="proposal-document">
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
            <div className="document-section">
              <div className="doc-section-index">01</div>
              <div><h2>The problem</h2><p>{proposal.problem}</p></div>
            </div>
            <div className="document-section">
              <div className="doc-section-index">02</div>
              <div><h2>Possible direction</h2><p>{proposal.direction}</p></div>
            </div>
            <div className="document-section">
              <div className="doc-section-index">03</div>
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
            <div className="document-section">
              <div className="doc-section-index">04</div>
              <div>
                <h2>Questions to resolve</h2>
                <ul className="question-list">
                  {proposal.questions.map((question) => <li key={question}>{question}</li>)}
                </ul>
              </div>
            </div>
            <div className="document-section revision-section">
              <div className="doc-section-index">05</div>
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
