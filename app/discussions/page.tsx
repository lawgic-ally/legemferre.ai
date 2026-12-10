import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import DiscussionFeed from "@/components/DiscussionFeed";
import { getPublicDiscussionFeed } from "@/lib/proposal-records";

export const metadata: Metadata = {
  title: "Public discussions — Legem Ferre",
  description: "Read the visible discussion attached to Legem Ferre proposals.",
};

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function DiscussionsPage() {
  const items = await getPublicDiscussionFeed();
  return <>
    <SiteHeader />
    <main className="subpage-main catalog-page discussion-page">
      <div className="subpage-intro">
        <div className="section-label"><span>PUBLIC WORKSPACE / 02</span> DISCUSSIONS</div>
        <h1>Standards take shape<br /><em>in the discussion.</em></h1>
        <p>Read public comments alongside the proposals they address. Posts appear here only after human review.</p>
        <div className="prototype-notice">
          <span className="notice-mark">i</span>
          <p><strong>Closed Preview · read only.</strong> Community posts are not yet open. This page lists only visible posts from community proposals; illustrative example content is never treated as real activity.</p>
        </div>
      </div>
      <DiscussionFeed items={items} />
    </main>
    <SiteFooter />
  </>;
}
