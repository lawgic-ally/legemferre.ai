"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Props = { slug: string };

type EvidenceDraft = {
  title: string;
  sourceUrl: string;
  publisher: string;
  publicationDate: string;
  evidenceType: string;
  claimSupported: string;
  limitations: string;
};

const emptyEvidence: EvidenceDraft = {
  title: "",
  sourceUrl: "",
  publisher: "",
  publicationDate: "",
  evidenceType: "research",
  claimSupported: "",
  limitations: "",
};

export default function ProposalContributions({ slug }: Props) {
  const router = useRouter();
  const [discussion, setDiscussion] = useState("");
  const [evidence, setEvidence] = useState<EvidenceDraft>(emptyEvidence);
  const [pendingAction, setPendingAction] = useState<"discussion" | "evidence" | null>(null);
  const [discussionMessage, setDiscussionMessage] = useState("");
  const [evidenceMessage, setEvidenceMessage] = useState("");

  async function submitDiscussion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pendingAction) return;
    setPendingAction("discussion");
    setDiscussionMessage("");

    try {
      const response = await fetch(`/api/v1/proposals/${encodeURIComponent(slug)}/discussion`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: discussion }),
      });
      const result = await response.json().catch(() => null) as { error?: string; status?: string } | null;
      if (response.status === 202 && result?.status === "pending_review") {
        setDiscussion("");
        setDiscussionMessage("Your contribution was received and is queued for human review. It is not public yet.");
      } else if (response.status === 401) {
        setDiscussionMessage("Sign in again before contributing.");
      } else if (response.status === 403 && result?.error === "verified_email_required") {
        setDiscussionMessage("Verify your email address before contributing.");
      } else if (response.status === 429) {
        setDiscussionMessage("You have reached the discussion posting limit. Please try again later.");
      } else if (response.status === 503) {
        setDiscussionMessage("Discussion contributions are disabled in this Preview.");
      } else {
        setDiscussionMessage("We could not submit this post. Your text remains in the field.");
      }
    } catch {
      setDiscussionMessage("The service could not be reached. Your text remains in the field.");
    } finally {
      setPendingAction(null);
    }
  }

  async function submitEvidence(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pendingAction) return;
    setPendingAction("evidence");
    setEvidenceMessage("");

    try {
      const response = await fetch(`/api/v1/proposals/${encodeURIComponent(slug)}/evidence`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(evidence),
      });
      const result = await response.json().catch(() => null) as { error?: string; status?: string } | null;
      if (response.ok && result?.status === "community_submitted") {
        setEvidence(emptyEvidence);
        setEvidenceMessage("Your source was added as a community submission. Its quality has not been independently reviewed.");
        router.refresh();
      } else if (response.status === 401) {
        setEvidenceMessage("Sign in again before contributing.");
      } else if (response.status === 403 && result?.error === "verified_email_required") {
        setEvidenceMessage("Verify your email address before contributing.");
      } else if (response.status === 429) {
        setEvidenceMessage("You have reached the evidence submission limit. Please try again later.");
      } else if (response.status === 503) {
        setEvidenceMessage("Evidence submissions are disabled in this Preview.");
      } else {
        setEvidenceMessage(result?.error === "invalid_evidence"
          ? "Check the HTTPS source URL and the field length limits."
          : "We could not add this source. Your entries remain in the form.");
      }
    } catch {
      setEvidenceMessage("The service could not be reached. Your entries remain in the form.");
    } finally {
      setPendingAction(null);
    }
  }

  return (
    <div className="builder-form proposal-contributions">
      <form onSubmit={submitDiscussion}>
        <div className="builder-step"><span>↳</span><div><h3>Add to the discussion</h3><p>Keep comments focused on the proposal and its evidence.</p></div></div>
        <label className="builder-field">
          Comment
          <textarea value={discussion} onChange={(event) => setDiscussion(event.target.value)} minLength={2} maxLength={5000} required rows={4} placeholder="What should reviewers or the proposer consider?" />
        </label>
        <p className="builder-prototype-note">Posts wait for human review before they appear publicly. Do not include passwords, private contact details, or other sensitive information.</p>
        <button className="button button-primary" type="submit" disabled={pendingAction !== null}>{pendingAction === "discussion" ? "Sending…" : "Submit for review"} <span aria-hidden="true">→</span></button>
        {discussionMessage && <p className="journey-message" role="status">{discussionMessage}</p>}
      </form>

      <form onSubmit={submitEvidence}>
        <div className="builder-step"><span>↳</span><div><h3>Attach a source</h3><p>Record the source and the specific claim it supports.</p></div></div>
        <label className="builder-field">Source title<input required minLength={3} maxLength={200} value={evidence.title} onChange={(event) => setEvidence((current) => ({ ...current, title: event.target.value }))} /></label>
        <label className="builder-field">HTTPS source URL<input type="url" required maxLength={2048} value={evidence.sourceUrl} onChange={(event) => setEvidence((current) => ({ ...current, sourceUrl: event.target.value }))} placeholder="https://…" /></label>
        <div className="builder-two-col">
          <label className="builder-field">Publisher <span>OPTIONAL</span><input maxLength={160} value={evidence.publisher} onChange={(event) => setEvidence((current) => ({ ...current, publisher: event.target.value }))} /></label>
          <label className="builder-field">Publication date <span>OPTIONAL</span><input type="date" value={evidence.publicationDate} onChange={(event) => setEvidence((current) => ({ ...current, publicationDate: event.target.value }))} /></label>
        </div>
        <label className="builder-field">Evidence type
          <select value={evidence.evidenceType} onChange={(event) => setEvidence((current) => ({ ...current, evidenceType: event.target.value }))}>
            <option value="research">Research</option>
            <option value="law">Law or regulation</option>
            <option value="standard">Standard or guidance</option>
            <option value="technical">Technical material</option>
            <option value="incident">Incident report</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label className="builder-field">Claim supported<textarea required minLength={10} maxLength={2500} rows={3} value={evidence.claimSupported} onChange={(event) => setEvidence((current) => ({ ...current, claimSupported: event.target.value }))} placeholder="What does this source support?" /></label>
        <label className="builder-field">Limitations <span>OPTIONAL</span><textarea maxLength={2000} rows={3} value={evidence.limitations} onChange={(event) => setEvidence((current) => ({ ...current, limitations: event.target.value }))} placeholder="Context, uncertainty, or limitations reviewers should know." /></label>
        <p className="builder-prototype-note">Sources are linked as supplied by contributors. Legem Ferre does not fetch or certify them. The destination may be an external website.</p>
        <button className="button button-primary" type="submit" disabled={pendingAction !== null}>{pendingAction === "evidence" ? "Adding source…" : "Attach source"} <span aria-hidden="true">→</span></button>
        {evidenceMessage && <p className="journey-message" role="status">{evidenceMessage}</p>}
      </form>
    </div>
  );
}


export function DiscussionReportAction({ slug, postId }: { slug: string; postId: string }) {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState("other");
  const [details, setDetails] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/v1/proposals/${encodeURIComponent(slug)}/discussion/${encodeURIComponent(postId)}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, details }),
      });
      if (response.status === 202) {
        setMessage("Report sent privately to the moderation team.");
        setOpen(false);
        setDetails("");
      } else if (response.status === 409) {
        setMessage("You have already reported this post.");
      } else if (response.status === 401) {
        setMessage("Sign in again before reporting.");
      } else if (response.status === 503) {
        setMessage("Reporting is unavailable while participation is disabled.");
      } else {
        setMessage("The report could not be submitted.");
      }
    } catch {
      setMessage("The report service could not be reached.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="discussion-report">
    <button type="button" className="button-secondary" onClick={() => setOpen((value) => !value)}>{open ? "Cancel report" : "Report post"}</button>
    {open && <form onSubmit={submit}>
      <label className="builder-field">Reason
        <select value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="abuse">Abuse or harmful conduct</option>
          <option value="privacy">Private or sensitive information</option>
          <option value="off-topic">Off-topic</option>
          <option value="other">Other concern</option>
        </select>
      </label>
      <label className="builder-field">Details <span>OPTIONAL</span><textarea value={details} onChange={(event) => setDetails(event.target.value)} maxLength={1000} rows={2} placeholder="Share the context moderators need." /></label>
      <button type="submit" className="button-secondary" disabled={busy}>{busy ? "Sending…" : "Send private report"}</button>
    </form>}
    {message && <p role="status">{message}</p>}
  </div>;
}
