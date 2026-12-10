"use client";

import { useEffect, useState } from "react";

type Pending = { slug: string; reference: string; postId: string; createdAt: string; body: string };
type Report = { id: string; slug: string; reference: string; postId: string; category: string; details: string | null; createdAt: string; state: string | null; reviewReason: string | null; reportedPostBody: string; postModerationState: string };

export default function ModerationQueue() {
  const [pending, setPending] = useState<Pending[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [reasons, setReasons] = useState<Record<string, string>>({});

  async function load() {
    setError("");
    try {
      const response = await fetch("/api/v1/moderation", { cache: "no-store" });
      if (!response.ok) throw new Error(response.status === 404 ? "This account is not allowlisted for moderation." : "Could not load the moderation queue.");
      const data = await response.json() as { pending: Pending[]; reports: Report[] };
      setPending(data.pending);
      setReports(data.reports);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load the moderation queue.");
    }
  }

  useEffect(() => { void load(); }, []);

  async function act(key: string, payload: Record<string, string>) {
    const reason = reasons[key]?.trim();
    if (!reason || reason.length < 3) {
      setError("Enter a short reason before recording a decision.");
      return;
    }
    setBusy(key);
    setError("");
    try {
      const response = await fetch("/api/v1/moderation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, reason }),
      });
      if (!response.ok) throw new Error("The decision could not be recorded.");
      setReasons((current) => ({ ...current, [key]: "" }));
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "The decision could not be recorded.");
    } finally {
      setBusy("");
    }
  }

  return <section className="moderation-queue">
    <p>Pending discussion posts and private reports. Every decision requires a reason and is added to the audit record.</p>
    {error && <p role="alert">{error}</p>}
    <h2>Posts awaiting review ({pending.length})</h2>
    {!pending.length && <p>No posts are waiting.</p>}
    {pending.map((post) => <article key={post.postId} className="moderation-card">
      <small>{post.reference} · {post.slug} · submitted {new Date(post.createdAt).toLocaleString()}</small>
      <p className="moderation-body">{post.body}</p>
      <label>Decision reason<textarea value={reasons[post.postId] ?? ""} onChange={(e) => setReasons((r) => ({ ...r, [post.postId]: e.target.value }))} maxLength={1000} rows={2} /></label>
      <div className="moderation-actions">
        <button disabled={busy !== ""} onClick={() => void act(post.postId, { kind: "post", id: post.postId, action: "publish" })}>Publish</button>
        <button disabled={busy !== ""} onClick={() => void act(post.postId, { kind: "post", id: post.postId, action: "hide" })}>Hide</button>
      </div>
    </article>)}
    <h2>Reader reports ({reports.length})</h2>
    {!reports.length && <p>No reports have been filed.</p>}
    {reports.map((report) => <article key={report.id} className="moderation-card">
      <small>{report.reference} · {report.slug} · {report.category} · {new Date(report.createdAt).toLocaleString()}</small>
      <p><strong>Reported post ({report.postModerationState}):</strong></p><blockquote className="moderation-body">{report.reportedPostBody}</blockquote><p>{report.details || "No additional details."}</p><a href={`/proposals/${encodeURIComponent(report.slug)}`} target="_blank" rel="noreferrer">Open proposal context ↗</a>
      <p>Current report status: {report.state ?? "new"}</p>
      {report.reviewReason && <p>Previous decision: {report.reviewReason}</p>}
      <label>Decision reason<textarea value={reasons[report.id] ?? ""} onChange={(e) => setReasons((r) => ({ ...r, [report.id]: e.target.value }))} maxLength={1000} rows={2} /></label>
      <div className="moderation-actions">
        <button disabled={busy !== ""} onClick={() => void act(report.id, { kind: "report", id: report.id, state: "under-review" })}>Mark for review</button>
        <button disabled={busy !== ""} onClick={() => void act(report.id, { kind: "report", id: report.id, state: "dismissed" })}>Dismiss report</button>
        <button disabled={busy !== ""} onClick={() => void act(report.id, { kind: "report", id: report.id, state: "action-taken" })}>Record action taken</button>
      </div>
    </article>)}
  </section>;
}
