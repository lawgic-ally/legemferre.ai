"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type ProposalRevisionDraft = {
  title: string;
  summary: string;
  category: string;
  problem: string;
  principle: string;
  requirements: string;
  scope: string;
  implementationGuidance: string;
  knownLimitations: string;
  openQuestions: string;
  changeSummary: string;
};

type Props = {
  slug: string;
  reference: string;
  initial: ProposalRevisionDraft;
};

function lines(value: string): string[] {
  return value.split("\n").map((item) => item.trim()).filter(Boolean);
}

export default function ProposalRevisionEditor({ slug, reference, initial }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(initial);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  function update(field: keyof ProposalRevisionDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setMessage("");

    try {
      const response = await fetch(`/api/v1/proposals/${encodeURIComponent(slug)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: draft.title,
          summary: draft.summary,
          category: draft.category,
          changeSummary: draft.changeSummary,
          content: {
            problem: draft.problem,
            scope: draft.scope,
            principle: draft.principle,
            requirements: lines(draft.requirements),
            implementationGuidance: draft.implementationGuidance || null,
            knownLimitations: lines(draft.knownLimitations),
            openQuestions: lines(draft.openQuestions),
          },
        }),
      });
      const result = await response.json().catch(() => null) as { error?: string; proposal?: { version: number } } | null;

      if (response.ok && result?.proposal?.version) {
        setMessage(`Revision ${result.proposal.version} added to ${reference}.`);
        setOpen(false);
        router.refresh();
        return;
      }
      if (response.status === 401) {
        setMessage("Your session ended. Sign in again before revising this proposal.");
      } else if (response.status === 404) {
        setMessage("This account cannot revise this proposal.");
      } else if (response.status === 409) {
        setMessage("The proposal text is frozen at its current process stage.");
      } else if (response.status === 503) {
        setMessage("Proposal revisions are disabled in this Preview.");
      } else if (response.status === 429) {
        setMessage("You have reached the revision limit. Please try again later.");
      } else {
        setMessage(result?.error === "change_summary_required"
          ? "Add a short summary of what changed."
          : "We could not save this revision. Your edits remain in this form.");
      }
    } catch {
      setMessage("The service could not be reached. Your edits remain in this form.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="proposal-revision-editor" aria-label="Proposal revisions">
      <button className="button button-secondary" type="button" onClick={() => { setOpen((value) => !value); setMessage(""); }}>
        {open ? "Close revision editor" : "Propose a revision"}
      </button>
      {open && (
        <form className="builder-form" onSubmit={submit}>
          <div className="builder-account-gate"><strong>Append-only revision.</strong> Your saved version will be added to the public history. Previous revisions remain available.</div>
          <label className="builder-field">Title<input required minLength={8} maxLength={120} value={draft.title} onChange={(event) => update("title", event.target.value)} /></label>
          <label className="builder-field">Short summary<textarea required minLength={20} maxLength={600} rows={3} value={draft.summary} onChange={(event) => update("summary", event.target.value)} /></label>
          <label className="builder-field">Category<input required minLength={2} maxLength={80} value={draft.category} onChange={(event) => update("category", event.target.value)} /></label>
          <label className="builder-field">Problem statement<textarea required minLength={20} maxLength={6000} rows={4} value={draft.problem} onChange={(event) => update("problem", event.target.value)} /></label>
          <label className="builder-field">Proposed principle<textarea required minLength={20} maxLength={6000} rows={4} value={draft.principle} onChange={(event) => update("principle", event.target.value)} /></label>
          <label className="builder-field">Requirements <span>ONE PER LINE · UP TO 12</span><textarea required rows={4} value={draft.requirements} onChange={(event) => update("requirements", event.target.value)} /></label>
          <label className="builder-field">Scope and affected groups<textarea required maxLength={4000} rows={3} value={draft.scope} onChange={(event) => update("scope", event.target.value)} /></label>
          <label className="builder-field">Implementation guidance <span>OPTIONAL</span><textarea maxLength={6000} rows={3} value={draft.implementationGuidance} onChange={(event) => update("implementationGuidance", event.target.value)} /></label>
          <div className="builder-two-col">
            <label className="builder-field">Known limitations and risks <span>ONE PER LINE</span><textarea rows={3} value={draft.knownLimitations} onChange={(event) => update("knownLimitations", event.target.value)} /></label>
            <label className="builder-field">Open questions <span>ONE PER LINE</span><textarea rows={3} value={draft.openQuestions} onChange={(event) => update("openQuestions", event.target.value)} /></label>
          </div>
          <label className="builder-field">What changed? <input required minLength={3} maxLength={500} value={draft.changeSummary} onChange={(event) => update("changeSummary", event.target.value)} placeholder="Briefly explain this revision." /></label>
          <div className="builder-actions">
            <button className="button button-primary" type="submit" disabled={pending}>{pending ? "Saving revision…" : "Add revision"} <span aria-hidden="true">→</span></button>
            <button className="builder-cancel" type="button" onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </form>
      )}
      {message && <p className="journey-message" role="status">{message}</p>}
    </section>
  );
}
