import { Suspense } from "react";
import Link from "next/link";
import { ResetPasswordForm } from "./ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <main className="auth-reset-page">
      <Link href="/launch#scene-4">← Return to access</Link>
      <p className="journey-kicker">ACCOUNT RECOVERY</p>
      <h1>Choose a new password</h1>
      <p>Reset links expire after one hour. If this link has expired, request another from the sign-in panel.</p>
      <Suspense fallback={<p>Loading reset form…</p>}>
        <ResetPasswordForm />
      </Suspense>
    </main>
  );
}
