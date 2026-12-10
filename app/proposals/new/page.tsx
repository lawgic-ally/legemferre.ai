"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { authClient } from "@/lib/auth-client";

type Draft = {
  title: string;
  summary: string;
  category: string;
  problem: string;
  principle: string;
  requirements: string;
  scope: string;
  implementationGuidance: string;
  limitations: string;
  questions: string;
};

const emptyDraft: Draft = {
  title: "",
  summary: "",
  category: "",
  problem: "",
  principle: "",
  requirements: "",
  scope: "",
  implementationGuidance: "",
  limitations: "",
  questions: "",
};

function lines(value: string): string[] {
  return value.split("\n").map((item) => item.trim()).filter(Boolean);
}

function SignInLink() {
  return <Link className="button button-primary" href="/launch?returnTo=%2Fproposals%2Fnew#scene-4">Sign in to submit <span aria-hidden="true">→</span></Link>;
}

function ActiveProposalBuilder() {
  const { data, isPending } = authClient.useSession();
  return (
    <ProposalBuilder
      authEnabled
      sessionPending={isPending}
      hasSession={Boolean(data?.user)}
      emailVerified={Boolean(data?.user?.emailVerified)}
    />
  );
}

function ProposalBuilder({
  authEnabled,
  sessionPending,
  hasSession,
  emailVerified,
}: {
  authEnabled: boolean;
  sessionPending: boolean;
  hasSession: boolean;
  emailVerified: boolean;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [preview, setPreview] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  function update(field: keyof Draft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function handlePreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setPreview(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submitProposal() {
    if (!authEnabled || !hasSession || !emailVerified || pending) return;
    if (requirements.length < 1 || requirements.length > 12 || requirements.some((item) => item.length < 8 || item.length > 1200)) {
      setMessage("Enter between 1 and 12 requirements, each between 8 and 1,200 characters.");
      return;
    }
    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/v1/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: draft.title,
          summary: draft.summary,
          category: draft.category,
          content: {
            problem: draft.problem,
            scope: draft.scope,
            principle: draft.principle,
            requirements: lines(draft.requirements),
            implementationGuidance: draft.implementationGuidance || null,
            knownLimitations: lines(draft.limitations),
            openQuestions: lines(draft.questions),
          },
        }),
      });
      const result = await response.json().catch(() => null) as {
        error?: string;
        proposal?: { slug: string; reference: string };
      } | null;

      if (response.ok && result?.proposal?.slug) {
        router.push(`/proposals/${result.proposal.slug}`);
        router.refresh();
        return;
      }
      if (response.status === 401) {
        setMessage("Your session ended. Sign in again to submit this proposal.");
      } else if (response.status === 403 && result?.error === "verified_email_required") {
        setMessage("Verify your email address before submitting a proposal.");
      } else if (response.status === 503) {
        setMessage("Participation is still disabled in this Preview. Your draft has not been submitted.");
      } else if (response.status === 429) {
        setMessage("You have reached the proposal submission limit. Please try again later.");
      } else {
        setMessage(result?.error === "invalid_proposal"
          ? "Please review the required fields and length limits."
          : "We could not submit this proposal. Your draft remains on this page.");
      }
    } catch {
      setMessage("The service could not be reached. Your draft remains on this page.");
    } finally {
      setPending(false);
    }
  }

  const requirements = lines(draft.requirements);
  const limitations = lines(draft.limitations);
  const questions = lines(draft.questions);

  return (
    <>
      <SiteHeader />
      <main className="proposal-builder-page">
        <div className="builder-topline">
          <Link href="/standards">← Standards</Link>
          <span>NEW PROPOSAL / WORKING DRAFT</span>
        </div>

        {!preview ? (
          <section className="builder-shell">
            <div className="builder-heading">
              <div className="section-label"><span>START WITH THE PROBLEM</span> PROPOSAL BUILDER</div>
              <h1>Make a case<br /><em>for a better standard.</em></h1>
              <p>This structured draft helps reviewers understand what needs to change, what you propose, and who may be affected. You can revise it before anything is submitted.</p>
              {!authEnabled ? (
                <div className="builder-account-gate"><strong>Participation is closed in this Preview.</strong> You can explore the builder, but drafts stay in this browser tab and cannot be submitted.</div>
              ) : !hasSession ? (
                <div className="builder-account-gate"><strong>Sign in is required to submit.</strong> Signing in leaves this page, so sign in before drafting if you want to submit without losing your work.</div>
              ) : !emailVerified ? (
                <div className="builder-account-gate"><strong>Verify your email to submit.</strong> The account must be verified before it can create public records.</div>
              ) : (
                <div className="builder-account-gate"><strong>Ready to submit.</strong> Submission creates a public, versioned proposal record.</div>
              )}
            </div>

            <form className="builder-form" onSubmit={handlePreview}>
              <div className="builder-step"><span>01</span><div><h2>Proposal title</h2><p>Use a clear name that describes the standard you want to develop.</p></div></div>
              <label className="builder-field">
                Title
                <input value={draft.title} onChange={(event) => update("title", event.target.value)} placeholder="e.g. Incident reporting for deployed AI" required minLength={8} maxLength={120} />
              </label>
              <label className="builder-field">
                Short summary
                <textarea value={draft.summary} onChange={(event) => update("summary", event.target.value)} placeholder="Summarize the proposal and why it matters." required minLength={20} maxLength={600} rows={3} />
              </label>
              <label className="builder-field">
                Category
                <input value={draft.category} onChange={(event) => update("category", event.target.value)} placeholder="e.g. Safety practice" required minLength={2} maxLength={80} />
              </label>

              <div className="builder-step"><span>02</span><div><h2>Define the problem</h2><p>Describe the gap or harm you want the standard to address.</p></div></div>
              <label className="builder-field">
                Problem statement
                <textarea value={draft.problem} onChange={(event) => update("problem", event.target.value)} placeholder="What is happening today, and why is a shared standard needed?" required minLength={20} maxLength={6000} rows={4} />
              </label>

              <div className="builder-step"><span>03</span><div><h2>Propose a principle and requirements</h2><p>Explain the direction, then write one requirement per line.</p></div></div>
              <label className="builder-field">
                Proposed principle
                <textarea value={draft.principle} onChange={(event) => update("principle", event.target.value)} placeholder="An adopting organization should…" required minLength={20} maxLength={6000} rows={4} />
              </label>
              <label className="builder-field">
                Requirements <span>ONE PER LINE · UP TO 12</span>
                <textarea value={draft.requirements} onChange={(event) => update("requirements", event.target.value)} placeholder={"Document the system's intended use and limits.\nProvide a clear incident escalation path."} required rows={4} />
              </label>

              <div className="builder-two-col">
                <label className="builder-field">
                  Scope and affected groups
                  <textarea value={draft.scope} onChange={(event) => update("scope", event.target.value)} placeholder="Where should this apply? Who may benefit or bear costs?" required maxLength={4000} rows={4} />
                </label>
                <label className="builder-field">
                  Implementation guidance <span>OPTIONAL</span>
                  <textarea value={draft.implementationGuidance} onChange={(event) => update("implementationGuidance", event.target.value)} placeholder="Practical steps or examples that may help an adopting organization." maxLength={6000} rows={4} />
                </label>
              </div>

              <div className="builder-two-col">
                <label className="builder-field">
                  Known limitations and risks <span>ONE PER LINE · OPTIONAL</span>
                  <textarea value={draft.limitations} onChange={(event) => update("limitations", event.target.value)} placeholder="What could go wrong or be difficult to apply?" rows={3} />
                </label>
                <label className="builder-field">
                  Open questions <span>ONE PER LINE · OPTIONAL</span>
                  <textarea value={draft.questions} onChange={(event) => update("questions", event.target.value)} placeholder="What should reviewers resolve?" rows={3} />
                </label>
              </div>

              <div className="builder-actions">
                <button className="button button-primary" type="submit">Review proposal <span aria-hidden="true">→</span></button>
                <span>Review the full draft before any submission.</span>
              </div>
            </form>
            <p className="builder-prototype-note">{authEnabled ? "Unsubmitted draft text stays in this browser tab. It is not saved until you submit." : "Preview only: this draft stays in this browser tab’s memory. It is not saved to an account, database, or public page."}</p>
          </section>
        ) : (
          <section className="builder-shell builder-preview">
            <div className="section-label"><span>PREVIEW</span> {authEnabled && hasSession && emailVerified ? "READY TO SUBMIT" : "NOT SUBMITTED"}</div>
            <h1>{draft.title}</h1>
            <p className="builder-preview-lede">{draft.summary}</p>
            <p className="catalog-category">{draft.category}</p>
            {([
              ["Problem", draft.problem],
              ["Proposed principle", draft.principle],
              ["Scope and affected groups", draft.scope],
              ["Implementation guidance", draft.implementationGuidance],
            ] as const).map(([heading, value]) => value.trim() ? (
              <section className="builder-preview-section" key={heading}><h2>{heading}</h2><p>{value}</p></section>
            ) : null)}
            {requirements.length > 0 && <section className="builder-preview-section"><h2>Requirements</h2><ol className="requirement-list">{requirements.map((item, index) => <li key={index}><span>{String(index + 1).padStart(2, "0")}</span>{item}</li>)}</ol></section>}
            {limitations.length > 0 && <section className="builder-preview-section"><h2>Known limitations and risks</h2><ul className="question-list">{limitations.map((item) => <li key={item}>{item}</li>)}</ul></section>}
            {questions.length > 0 && <section className="builder-preview-section"><h2>Open questions</h2><ul className="question-list">{questions.map((item) => <li key={item}>{item}</li>)}</ul></section>}
            <div className="builder-actions">
              <button className="button button-primary" type="button" onClick={() => { setMessage(""); setPreview(false); }}>Continue editing</button>
              {!authEnabled ? <span>Submission is disabled in this Preview.</span>
                : sessionPending ? <span>Checking account…</span>
                : !hasSession ? <SignInLink />
                : !emailVerified ? <span>Verify your email before submitting.</span>
                : <button className="button button-primary" type="button" disabled={pending} onClick={submitProposal}>{pending ? "Submitting…" : "Submit for process review"} <span aria-hidden="true">→</span></button>}
              <Link className="builder-cancel" href="/standards">Leave preview</Link>
            </div>
            {message && <p className="journey-message" role="status">{message}</p>}
            {authEnabled && hasSession && emailVerified && <p className="builder-prototype-note">Submission makes this proposal publicly readable and creates revision 1. It does not adopt a standard or cast a vote.</p>}
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}

export default function NewProposalPage() {
  if (process.env.NEXT_PUBLIC_AUTH_ENABLED === "true") return <ActiveProposalBuilder />;
  return <ProposalBuilder authEnabled={false} sessionPending={false} hasSession={false} emailVerified={false} />;
}
