"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function ResetPasswordForm({ authEnabled = false }: { authEnabled?: boolean } = {}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!authEnabled) {
      setMessage("Account recovery is disabled in this preview. No password was sent or changed.");
      return;
    }
    if (!token) {
      setMessage("This reset link is missing a token. Request a new link from the access screen.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    setPending(true);
    setMessage("");

    try {
      const { error } = await authClient.resetPassword({ newPassword: password, token });
      if (error) {
        setMessage(error.status === 503
          ? "Account access is not connected in this preview."
          : "This reset link is invalid or expired. Request a new one.");
        return;
      }
      setMessage("Your password has been updated. Sign in with your new password.");
      window.setTimeout(() => router.push("/launch#scene-4"), 900);
    } catch {
      setMessage("Account access is temporarily unavailable. Please try again later.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="journey-form" onSubmit={submit}>
      {!authEnabled && <p className="journey-auth-note" role="status">Account recovery is disabled in this preview. Do not enter a password.</p>}
      <label>New password
        <input name="password" type="password" minLength={12} maxLength={128} autoComplete="new-password" required disabled={!authEnabled} />
      </label>
      <button className="journey-submit" type="submit" disabled={pending || !token || !authEnabled}>
        {pending ? "Please wait…" : "Update password"} <span>→</span>
      </button>
      {message && <p className="journey-message" role="status">{message}</p>}
    </form>
  );
}
