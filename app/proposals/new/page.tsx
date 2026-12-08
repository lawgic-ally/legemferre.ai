"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

type Draft = {
  title: string;
  problem: string;
  requirement: string;
  evidence: string;
  scope: string;
  risks: string;
};

const emptyDraft: Draft = { title: "", problem: "", requirement: "", evidence: "", scope: "", risks: "" };

export default function NewProposalPage() {
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [preview, setPreview] = useState(false);

  function update(field: keyof Draft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function handlePreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPreview(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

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
              <div className="section-label"><span>START WITH THE PROBLEM</span> PROPOSAL BUILDER / PROTOTYPE</div>
              <h1>Make a case<br /><em>for a better standard.</em></h1>
              <p>This structured draft helps reviewers understand what needs to change, what you propose, and who may be affected. You can revise it before anything is submitted.</p>
              <div className="builder-account-gate"><strong>Account required to submit.</strong> In the working platform, sign-in will be required to create, discuss, and vote. This prototype does not create an account or submit your draft. <Link href="/join">View account access →</Link></div>
            </div>

            <form className="builder-form" onSubmit={handlePreview}>
              <div className="builder-step"><span>01</span><div><h2>Proposal title</h2><p>Use a clear name that describes the standard you want to develop.</p></div></div>
              <label className="builder-field">
                Title
                <input value={draft.title} onChange={(event) => update("title", event.target.value)} placeholder="e.g. Incident reporting for deployed AI" required maxLength={120} />
              </label>

              <div className="builder-step"><span>02</span><div><h2>Define the problem</h2><p>Describe the gap or harm you want the standard to address.</p></div></div>
              <label className="builder-field">
                Problem statement
                <textarea value={draft.problem} onChange={(event) => update("problem", event.target.value)} placeholder="What is happening today, and why is a shared standard needed?" required rows={4} />
              </label>

              <div className="builder-step"><span>03</span><div><h2>Propose a requirement</h2><p>Write what an organization adopting the standard should do.</p></div></div>
              <label className="builder-field">
                Proposed requirement
                <textarea value={draft.requirement} onChange={(event) => update("requirement", event.target.value)} placeholder="An adopting organization should…" required rows={4} />
              </label>

              <div className="builder-two-col">
                <label className="builder-field">
                  Evidence and references <span>OPTIONAL AT FIRST DRAFT</span>
                  <textarea value={draft.evidence} onChange={(event) => update("evidence", event.target.value)} placeholder="Links, research, incident reports, or explain what evidence is still needed." rows={4} />
                </label>
                <label className="builder-field">
                  Scope and affected groups
                  <textarea value={draft.scope} onChange={(event) => update("scope", event.target.value)} placeholder="Where should this apply? Who may benefit or bear costs?" rows={4} />
                </label>
              </div>

              <label className="builder-field">
                Risks and open questions
                <textarea value={draft.risks} onChange={(event) => update("risks", event.target.value)} placeholder="What could go wrong? What should reviewers examine?" rows={3} />
              </label>

              <div className="builder-actions">
                <button className="button button-primary" type="submit">Preview draft <span aria-hidden="true">→</span></button>
                <span>Nothing is published or sent.</span>
              </div>
            </form>
            <p className="builder-prototype-note">Prototype only: this draft stays in this browser tab’s memory. It is not saved to an account, database, or public page.</p>
          </section>
        ) : (
          <section className="builder-shell builder-preview">
            <div className="section-label"><span>PREVIEW</span> NOT SUBMITTED</div>
            <h1>{draft.title}</h1>
            <p className="builder-preview-lede">Review the structure before submission. This is a local preview; the draft has not been saved or shared.</p>
            {([
              ["Problem", draft.problem],
              ["Proposed requirement", draft.requirement],
              ["Evidence and references", draft.evidence],
              ["Scope and affected groups", draft.scope],
              ["Risks and open questions", draft.risks],
            ] as const).map(([heading, value]) => value.trim() ? (
              <section className="builder-preview-section" key={heading}><h2>{heading}</h2><p>{value}</p></section>
            ) : null)}
            <div className="builder-actions">
              <button className="button button-primary" type="button" onClick={() => setPreview(false)}>Continue editing</button>
              <Link className="builder-cancel" href="/standards">Leave preview</Link>
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
