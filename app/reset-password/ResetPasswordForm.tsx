"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
      <label>New password
        <input name="password" type="password" minLength={12} maxLength={128} autoComplete="new-password" required />
      </label>
      <button className="journey-submit" type="submit" disabled={pending || !token}>
        {pending ? "Please wait…" : "Update password"} <span>→</span>
      </button>
      {message && <p className="journey-message" role="status">{message}</p>}
    </form>
  );
}
