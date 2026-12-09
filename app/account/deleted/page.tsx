import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export default function AccountDeletedPage() {
  return (
    <>
      <SiteHeader />
      <main className="subpage-main privacy-settings-page">
        <div className="section-label"><span>ACCOUNT / PRIVACY</span> REQUEST COMPLETE</div>
        <h1>Your account has been deleted.</h1>
        <p>
          Your sign-in details, linked identities, and sessions have been removed.
          Public contributions remain in the standards record under a neutral
          “Deleted account” label, as explained before confirmation.
        </p>
        <Link className="button button-primary" href="/standards">
          Return to standards <span aria-hidden="true">→</span>
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
