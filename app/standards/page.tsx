import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import StandardsCatalog from "./StandardsCatalog";

export const metadata: Metadata = {
  title: "Standards catalogue — Legem Ferre",
  description: "Explore prototype proposal concepts and the topics they address.",
};

export default function StandardsPage() {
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
            <p><strong>Early prototype.</strong> The entries below are illustrative concepts, not live proposals or adopted standards. The platform’s governance and submission process are still being defined.</p>
          </div>
        </div>
        <div className="catalog-create-row"><div><strong>Have a standard to propose?</strong><span>Start with a structured draft; nothing is published until you submit it.</span></div><a className="button button-primary" href="/proposals/new">Start a proposal <span aria-hidden="true">→</span></a></div>
        <StandardsCatalog />
      </main>
      <SiteFooter />
    </>
  );
}
