"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export default function JoinPage() {
  const [mode, setMode] = useState<"create" | "signin">("create");
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Prototype only: no account was created and no information was sent or saved.");
  }

  return (
    <>
      <SiteHeader />
      <main className="account-page">
        <section className="account-shell">
          <div className="account-intro">
            <div className="section-label"><span>PARTICIPATE</span> ACCOUNT ACCESS / PROTOTYPE</div>
            <h1>Join the work.<br /><em>Keep your identity yours.</em></h1>
            <p>Read the entire commons without signing in. Use an account only when you want to propose, discuss, or vote.</p>
            <div className="account-assurance"><span aria-hidden="true">i</span><p><strong>Minimal by design.</strong> No legal name, email, phone number, identity document, employer, or professional title is required to create an account.</p></div>
          </div>

          <div className="account-panel">
            <div className="account-tabs" role="tablist" aria-label="Account access">
              <button type="button" role="tab" aria-selected={mode === "create"} onClick={() => { setMode("create"); setMessage(""); }}>Create account</button>
              <button type="button" role="tab" aria-selected={mode === "signin"} onClick={() => { setMode("signin"); setMessage(""); }}>Sign in</button>
            </div>
            <form className="account-form" onSubmit={handleSubmit}>
              <label>
                Public nickname
                <input name="nickname" autoComplete="username" placeholder="How people will see you" required />
              </label>
              <label>
                Password
                <input name="password" type="password" autoComplete={mode === "create" ? "new-password" : "current-password"} placeholder="Enter your password" required />
              </label>
              {mode === "create" && (
                <details className="optional-recovery">
                  <summary>Add a recovery email <span>OPTIONAL</span></summary>
                  <label>
                    Recovery email
                    <input type="email" name="recoveryEmail" autoComplete="email" placeholder="Only used if you choose to add it" />
                  </label>
                  <p>This is optional. You can also use a recovery code or passkey instead.</p>
                </details>
              )}
              <button className="button button-primary account-submit" type="submit">{mode === "create" ? "Create account" : "Sign in"} <span aria-hidden="true">→</span></button>
              {message && <p className="prototype-response" role="status">{message}</p>}
            </form>
            <div className="account-divider"><span>OR</span></div>
            <button className="wallet-option" type="button" onClick={() => setMessage("Wallet sign-in is a design preview only. No wallet was connected and no signature was requested.")}>
              <span className="wallet-glyph" aria-hidden="true">◇</span>
              <span><strong>Continue with a wallet</strong><small>Optional · signature only · no funds moved</small></span>
              <span aria-hidden="true">↗</span>
            </button>
            <p className="account-privacy">Wallet addresses are public and can be linked to on-chain activity. A wallet never gives extra voting power.</p>
          </div>

          <div className="account-settings-preview">
            <div>
              <span className="governance-card-index">ACCOUNT SETTINGS / OPTIONAL</span>
              <h2>Share more only if you choose.</h2>
              <p>A future profile can add a photo, short bio, or links to X and LinkedIn. Each field will be optional, removable, and separate from voting weight.</p>
            </div>
            <div className="optional-chips"><span>Photo</span><span>Bio</span><span>X</span><span>LinkedIn</span><span>Recovery email</span></div>
          </div>
          <p className="account-prototype-note">Visual prototype only. Account creation, sign-in, wallet connection, and recovery are not connected to a service. Form entries are not submitted or stored by this page.</p>
          <Link className="account-back-link" href="/">← Back to the commons</Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
