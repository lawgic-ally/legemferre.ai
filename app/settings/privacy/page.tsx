import Link from "next/link";
import { headers } from "next/headers";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import PrivacySettings from "./PrivacySettings";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function PrivacySettingsPage() {
  if (process.env.AUTH_ENABLED !== "true") {
    return (
      <>
        <SiteHeader />
        <main className="subpage-main privacy-settings-page">
          <div className="section-label"><span>ACCOUNT / PRIVACY</span> CLOSED PREVIEW</div>
          <h1>Account privacy controls.</h1>
          <div className="prototype-notice">
            <span className="notice-mark">i</span>
            <p><strong>Account access is closed.</strong> Export and deletion controls are prepared for future signed-in accounts. No account data is accepted in this preview.</p>
          </div>
          <Link className="button button-primary" href="/standards">Browse standards <span aria-hidden="true">→</span></Link>
        </main>
        <SiteFooter />
      </>
    );
  }

  const { auth } = await import("@/lib/auth");
  const session = await auth.api.getSession({
    headers: await headers(),
    query: { disableCookieCache: true },
  });

  if (!session) {
    return (
      <>
        <SiteHeader />
        <main className="subpage-main privacy-settings-page">
          <div className="section-label"><span>ACCOUNT / PRIVACY</span> SIGN IN REQUIRED</div>
          <h1>Sign in to manage your data.</h1>
          <p>These controls are available only to the account owner.</p>
          <Link className="button button-primary" href="/launch#scene-4">Continue to sign in <span aria-hidden="true">→</span></Link>
        </main>
        <SiteFooter />
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="subpage-main privacy-settings-page">
        <div className="section-label"><span>ACCOUNT / PRIVACY</span> YOUR DATA</div>
        <h1>Manage your account data.</h1>
        <p className="privacy-settings-intro">
          Export your information or request account deletion. Account access
          remains subject to the published privacy and retention rules.
        </p>
        <PrivacySettings />
      </main>
      <SiteFooter />
    </>
  );
}
