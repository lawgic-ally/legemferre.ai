import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import StandardsCatalog from "./StandardsCatalog";
import { getPublicProposals } from "@/lib/proposal-records";

export const metadata: Metadata = {
  title: "Standards catalogue — Legem Ferre",
  description: "Explore prototype proposal concepts and the topics they address.",
};

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function StandardsPage() {
  const proposals = await getPublicProposals();
  return (
    <>
      <SiteHeader />
      <main className="subpage-main catalog-page">
        <div className="subpage-intro">
          <div className="section-label"><span>PUBLIC WORKSPACE / 01</span> STANDARDS CATALOGUE</div>
          <h1>Ideas for standards,<br /><em>open to scrutiny.</em></h1>
          <p>
            Browse the concepts being used to shape the first standards process.
            Each page explains the problem, a possible direction, and the questions
            a real proposal would need to answer.
          </p>
          <div className="prototype-notice">
            <span className="notice-mark">i</span>
            <p><strong>Early prototype.</strong> Each record is labeled as an illustrative concept or a community proposal. A proposal is not an adopted standard unless its release record says so. The governance and submission process are still being defined.</p>
          </div>
        </div>
        <div className="catalog-create-row"><div><strong>Closed preview · read only</strong><span>Participation is not open. The entries in this catalogue are illustrative concepts.</span></div><div className="catalog-create-actions"><a className="button button-primary" href="/discussions">Read discussions <span aria-hidden="true">→</span></a><a className="button button-secondary" href="/process">View the process <span aria-hidden="true">→</span></a></div></div>
        <StandardsCatalog proposals={proposals} />
      </main>
      <SiteFooter />
    </>
  );
}
