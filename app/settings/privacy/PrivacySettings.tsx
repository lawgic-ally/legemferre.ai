"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function PrivacySettings() {
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function requestDeletion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");

    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    const acknowledged = formData.get("acknowledge") === "on";
    if (!acknowledged) {
      setMessage("Please confirm that you understand the public contribution retention rule.");
      setPending(false);
      return;
    }

    try {
      const result = await authClient.deleteUser({
        password,
        callbackURL: "/settings/privacy?deleted=1",
      });
      if (result.error) {
        setMessage("We couldn’t request deletion. Check your password and try again.");
      } else {
        setMessage("Check the email address on your account for a confirmation link. Your account is deleted only after you open that link.");
        setConfirming(false);
      }
    } catch {
      setMessage("Account deletion is temporarily unavailable. Please try again later.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="privacy-settings-content">
      <section className="privacy-action-card">
        <div className="section-label"><span>YOUR DATA / 01</span> ACCOUNT EXPORT</div>
        <h2>Get a copy of your account data.</h2>
        <p>
          Download a JSON file with your account details, session dates, and
          proposal, discussion, review, and evidence contributions.
        </p>
        <p className="privacy-muted">
          Password verifiers, session and email tokens, provider tokens, and
          abuse-prevention digests are never included.
        </p>
        <a className="button button-primary" href="/api/account/export" download>
          Download my data <span aria-hidden="true">↓</span>
        </a>
      </section>

      <section className="privacy-action-card privacy-delete-card">
        <div className="section-label"><span>YOUR DATA / 02</span> ACCOUNT DELETION</div>
        <h2>Delete your account.</h2>
        <p>
          Your sign-in details, linked identities, and sessions will be removed
          after you confirm the request by email.
        </p>
        <div className="privacy-retention-note">
          <strong>Your public contributions remain in the record.</strong>
          <p>
            Proposal text, discussion, reviews, and revision history stay
            available for accountability. Your account identifier is replaced
            with “Deleted account.” Public text is not automatically edited to
            remove personal details you included in it.
          </p>
        </div>

        {!confirming ? (
          <button className="button button-secondary" type="button" onClick={() => { setMessage(""); setConfirming(true); }}>
            Request account deletion
          </button>
        ) : (
          <form className="privacy-delete-form" onSubmit={requestDeletion}>
            <label htmlFor="delete-account-password">Confirm with your password</label>
            <input id="delete-account-password" name="password" type="password" autoComplete="current-password" required minLength={12} />
            <label className="privacy-acknowledge">
              <input name="acknowledge" type="checkbox" required />
              <span>I understand my public contributions will remain under a “Deleted account” label.</span>
            </label>
            <div className="privacy-form-actions">
              <button className="button button-secondary" type="button" onClick={() => setConfirming(false)} disabled={pending}>
                Cancel
              </button>
              <button className="button button-danger" type="submit" disabled={pending}>
                {pending ? "Sending confirmation…" : "Email me a confirmation link"}
              </button>
            </div>
          </form>
        )}
        {message && <p className="privacy-status" role="status" aria-live="polite">{message}</p>}
      </section>
      <Link href="/standards" className="privacy-back-link">← Back to standards</Link>
    </div>
  );
}
