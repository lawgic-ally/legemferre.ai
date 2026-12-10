import Link from "next/link";
import { headers } from "next/headers";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import ModerationQueue from "@/components/ModerationQueue";
import { getModerator } from "@/lib/security/moderator-auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function ModerationPage() {
  const moderator = await getModerator(new Request("https://legemferre.invalid/moderation", { headers: await headers() }));
  return <>
    <SiteHeader />
    <main className="subpage-main">
      <div className="proposal-breadcrumbs"><Link href="/">Home</Link><span>/</span><span>Moderation</span></div>
      <p className="section-label"><span>PRIVATE OPERATIONS</span></p>
      <h1>Discussion moderation</h1>
      {!moderator.ok
        ? <p role="status">This page is available only to an authenticated, allowlisted moderator while moderation is enabled.</p>
        : <ModerationQueue />}
    </main>
    <SiteFooter />
  </>;
}
