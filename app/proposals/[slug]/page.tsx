import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getPublicProposal, isProposalOwner } from "@/lib/proposal-records";
import ProposalRevisionEditor from "@/components/ProposalRevisionEditor";
import ProposalContributions, { DiscussionReportAction } from "@/components/ProposalContributions";


export const dynamic = "force-dynamic";
export const dynamicParams = true;
export const runtime = "nodejs";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const proposal = await getPublicProposal(slug);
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
  const proposal = await getPublicProposal(slug);
  if (!proposal) notFound();

  let canEdit = false;
  let canContribute = false;
  if (process.env.AUTH_ENABLED === "true" && proposal.recordKind === "community") {
    try {
      const { auth } = await import("@/lib/auth");
      const session = await auth.api.getSession({
        headers: await headers(),
        query: { disableCookieCache: true },
      });
      if (session?.user.emailVerified) {
        canContribute = true;
        canEdit = await isProposalOwner(slug, session.user.id);
      }
    } catch {
      canEdit = false;
    }
  }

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
              <span className="prototype-badge">{proposal.recordKind === "illustrative" ? "Illustrative concept" : "Community proposal"}</span>
              <span>{proposal.reference}</span>
            </div>
            <p className="catalog-category">{proposal.category}</p>
            <h1>{proposal.title}</h1>
            <p className="detail-summary">{proposal.summary}</p>
            <div className="detail-facts">
              <div><span>Current stage</span><strong>{proposal.stage}</strong></div>
              <div><span>Version</span><strong>{proposal.recordKind === "illustrative" ? `Concept v${proposal.version}` : `Revision ${proposal.version}`}</strong></div>
              <div><span>Updated</span><strong>{proposal.updated}</strong></div>
            </div>
            {canEdit && <ProposalRevisionEditor
              slug={proposal.slug}
              reference={proposal.reference}
              initial={{
                title: proposal.title,
                summary: proposal.summary,
                category: proposal.category,
                problem: proposal.problem,
                principle: proposal.direction,
                requirements: proposal.requirements.join("\n"),
                scope: proposal.scope ?? "",
                implementationGuidance: proposal.implementationGuidance ?? "",
                knownLimitations: proposal.limitations?.join("\\n") ?? "",
                openQuestions: proposal.questions.join("\\n"),
                changeSummary: "",
              }}
            />}
            <div className="document-section" id="problem">
              <div className="doc-section-index">01</div>
              <div><h2>The problem</h2><p>{proposal.problem}</p></div>
            </div>
            <div className="document-section" id="direction">
              <div className="doc-section-index">02</div>
              <div><h2>Possible direction</h2><p>{proposal.direction}</p>{proposal.implementationGuidance ? <><h3>Implementation guidance</h3><p>{proposal.implementationGuidance}</p></> : null}</div>
            </div>
            <div className="document-section" id="scope">
              <div className="doc-section-index">03</div>
              <div><h2>Scope and limitations</h2><p>{proposal.scope || "This concept has not yet defined its intended sectors, deployment contexts, or exclusions. These should be made explicit before formal review."}</p>{proposal.limitations?.length ? <ul className="question-list">{proposal.limitations.map((limitation) => <li key={limitation}>{limitation}</li>)}</ul> : null}</div>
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
                <p className="section-intro">A real proposal should cite primary sources, explain how evidence was gathered, and distinguish verified facts from assumptions. Community-submitted sources are not independently verified by this page.</p>
                {proposal.evidence?.length ? <ul className="record-list">{proposal.evidence.map((item) => <li key={item.sourceUrl}><a href={item.sourceUrl} target="_blank" rel="noreferrer">{item.title} ↗</a><span>{item.publisher || "Source"} · {item.evidenceType}{item.publicationDate ? ` · published ${item.publicationDate}` : ""} · added {item.addedAt}</span><p>{item.claimSupported}</p>{item.limitations ? <p className="record-list-note">Limitations: {item.limitations}</p> : null}</li>)}</ul> : <div className="record-empty-state"><strong>No evidence attached</strong><span>This record has no source bundle yet. Links, publication dates, relevant extracts, and limitations will be recorded here.</span></div>}
              </div>
            </div>
            <div className="document-section" id="discussion">
              <div className="doc-section-index">07</div>
              <div>
                <h2>Discussion and objections</h2>
                <p className="section-intro">Substantive objections should remain visible until answered, withdrawn, or explicitly carried forward.</p>
                {proposal.discussion?.length || proposal.objections?.length ? <div className="record-list">{proposal.objections?.map((item, index) => <article className="record-objection" key={`objection-${index}`}><strong>Objection · {item.category} · {item.state}</strong><p>{item.statement}</p><span>{item.rationale}</span></article>)}{proposal.discussion?.map((item, index) => <article className="record-comment" key={`comment-${index}`}><span>{item.actorKind === "agent" ? "AI agent" : "Community contributor"} · {item.createdAt}</span><p>{item.body}</p>{canContribute && item.postId && <DiscussionReportAction slug={proposal.slug} postId={item.postId} />}</article>)}</div> : <div className="record-empty-state"><strong>No community discussion</strong><span>Comments, evidence submissions, author responses, and an objection-response matrix will appear here when participation is enabled.</span></div>}
              </div>
              {proposal.recordKind === "community" && canContribute && <ProposalContributions slug={proposal.slug} />}
            </div>
            <div className="document-section" id="review">
              <div className="doc-section-index">08</div>
              <div>
                <h2>Independent review</h2>
                <p className="section-intro">Reviewers should publish their relevant expertise, affiliations, conflicts, findings, and limitations.</p>
                {proposal.reviews?.length ? <ul className="record-list">{proposal.reviews.map((item, index) => <li key={`review-${index}`}><strong>{item.recommendation}</strong><span>{item.submittedAt} · {item.expertise || "Expertise not stated"}</span><p>{item.analysis}</p><p className="record-list-note">Affiliations and conflicts: {item.affiliations}</p>{item.limitations ? <p className="record-list-note">Limitations: {item.limitations}</p> : null}</li>)}</ul> : <div className="record-empty-state"><strong>No review reports</strong><span>No reviewer has assessed this {proposal.recordKind === "illustrative" ? "illustrative concept." : "proposal yet."}</span></div>}
              </div>
            </div>
            <div className="document-section stage-history-section" id="stage-history">
              <div className="doc-section-index">09</div>
              <div><h2>Stage history</h2><p className="section-intro">{proposal.recordKind === "illustrative" ? "The stage label above is illustrative fixture data, not a recorded community transition." : "Transitions are append-only and tied to the policy version and reason recorded at the time."}</p>{proposal.stageHistory?.length ? <ol className="record-history-list">{proposal.stageHistory.map((event, index) => <li key={`stage-${index}`}><span>{event.stage} · {event.date}</span><p>{event.reason}</p><small>Process rules {event.policyVersion}</small></li>)}</ol> : <div className="record-empty-state"><strong>No stage events recorded</strong><span>When a transition occurs, the record will show its rule version, required checklist, and reason.</span></div>}</div>
            </div>
            <div className="document-section revision-section" id="history">
              <div className="doc-section-index">10</div>
              <div>
                <h2>Revision history</h2>
                {proposal.revisionHistory?.length ? proposal.revisionHistory.map((revision) => <div className="revision-row" key={revision.version}><span className="revision-dot" /><div><strong>Revision {revision.version}</strong><p>{revision.changeSummary}</p><code>{revision.contentHash.slice(0, 16)}…</code></div><time>{revision.date}</time></div>) : <div className="revision-row"><span className="revision-dot" /><div><strong>{proposal.recordKind === "illustrative" ? `Concept v${proposal.version}` : `Revision ${proposal.version}`}</strong><p>{proposal.recordKind === "illustrative" ? "Seeded as an illustrative example for product discussion." : "Current submitted revision."}</p></div><time>{proposal.updated}</time></div>}
                <p className="revision-note">{proposal.recordKind === "illustrative" ? "There is no community vote or adoption record for this concept." : "A proposal record is not an adoption or compliance certification."}</p>
              </div>
            </div>
          </article>
          <aside className="proposal-aside">
            <div className="aside-card">
              <div className="aside-card-label">RECORD STATUS</div>
              <span className={`catalog-status stage-${proposal.stage.toLowerCase().replaceAll(" ", "-")}`}><i />{proposal.stage}</span>
              <p>{proposal.recordKind === "illustrative" ? "This label demonstrates a possible workflow state. It does not represent a real review or community decision." : "This stage reflects the latest recorded transition. Review the stage history and governing policy before drawing conclusions."}</p>
            </div>
            <div className="aside-card">
              <div className="aside-card-label">NEXT PROCESS GATE</div>
              <p>{proposal.stage === "Draft concept" ? "Define scope, evidence, and process-fit before opening public discussion." : proposal.stage === "Discussion" ? "Record material objections and responses before independent review." : proposal.stage === "Expert review" ? "Publish independent reports and responses before ballot preparation." : "Consult the recorded stage history and applicable process rules for the next gate."}</p>
              <p className="aside-muted">No stage transition occurs automatically.</p>
            </div>
            <div className="aside-card">
              <div className="aside-card-label">SCOPE</div>
              <p>{proposal.category}</p>
              <p className="aside-muted">{proposal.scope || "No jurisdiction, sector, or implementation claim has been finalized."}</p>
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
