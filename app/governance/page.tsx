import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Governance — Legem Ferre",
  description:
    "A working draft of the open, human-accountable process proposed for developing voluntary AI standards.",
};

const stages = [
  {
    number: "01",
    title: "Submit",
    label: "Author-led",
    body: "A proposal starts with a defined problem, intended scope, supporting evidence, expected effects, and the author’s relevant affiliations and conflicts.",
    record: "Proposal text · evidence · disclosures",
  },
  {
    number: "02",
    title: "Triage",
    label: "Process check",
    body: "A published checklist checks completeness, scope, duplication, safety, and whether the topic fits the commons. Triage does not decide whether the idea is correct.",
    record: "Checklist · reasons · appeal route",
  },
  {
    number: "03",
    title: "Discuss",
    label: "Open participation",
    body: "Anyone can comment, submit evidence, identify affected groups, and raise objections. The facilitator records and works through substantive objections before a ballot is considered; authors respond in a visible revision record.",
    record: "Comments · evidence · response matrix",
  },
  {
    number: "04",
    title: "Review",
    label: "Plural expertise",
    body: "Legal, technical, security, safety, and impact reviewers assess the draft. Reviewers publish their relevant expertise, affiliations, and conflicts.",
    record: "Review reports · author responses",
  },
  {
    number: "05",
    title: "Prepare",
    label: "Readiness gate",
    body: "Before a vote is scheduled, an independent facilitator confirms that the final text, ballot wording, electorate, timetable, threshold, quorum, and unresolved objections are public.",
    record: "Locked ballot · decision rules · objections",
  },
  {
    number: "06",
    title: "Decide",
    label: "Human decision",
    body: "Eligible participants vote under the rules published in advance. Results include turnout, abstentions, conflicts or recusals, and the reproducible tally.",
    record: "Anonymized ballot record · tally · rationale",
  },
  {
    number: "07",
    title: "Release & review",
    label: "Versioned standard",
    body: "An adopted standard is published with a stable version, signed release, implementation guidance, change history, and a review date. Revisions use the same visible process.",
    record: "Standard · implementation guide · release record",
  },
];

export default function GovernancePage() {
  return (
    <>
      <SiteHeader />
      <main className="subpage-main catalog-page governance-page">
        <div className="subpage-intro governance-intro">
          <div className="section-label"><span>PUBLIC GOVERNANCE / 02</span> WORKING DRAFT</div>
          <h1>Trust is built into<br /><em>the process.</em></h1>
          <p>
            Standards earn credibility through the way they are made: evidence in the
            open, meaningful review, clear decision rules, and a record that can be
            challenged and revised.
          </p>
          <div className="prototype-notice governance-draft-notice">
            <span className="notice-mark">i</span>
            <p><strong>Proposed governance model · not adopted.</strong> This page is a discussion draft for the first pilot. No voting rules, membership criteria, or proposal decisions are currently in force.</p>
          </div>
        </div>

        <section className="governance-section" aria-labelledby="process-title">
          <div className="governance-section-heading">
            <div className="section-label"><span>01</span> A VISIBLE ROUTE TO A DECISION</div>
            <h2 id="process-title">Every stage leaves<br /><em>a public record.</em></h2>
            <p>The proposed sequence separates open participation, specialist advice, and the community decision. No stage can silently change the rules for the next one.</p>
          </div>
          <ol className="governance-flow">
            {stages.map((stage) => (
              <li className="governance-stage" key={stage.number}>
                <span className="governance-stage-number">{stage.number}</span>
                <div className="governance-stage-main">
                  <div className="governance-stage-top">
                    <h3>{stage.title}</h3>
                    <span>{stage.label}</span>
                  </div>
                  <p>{stage.body}</p>
                  <div className="governance-record"><span>RECORD</span>{stage.record}</div>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="governance-section governance-roles-section" aria-labelledby="roles-title">
          <div className="governance-section-heading">
            <div className="section-label"><span>02</span> DISTINCT RESPONSIBILITIES</div>
            <h2 id="roles-title">Advice informs.<br /><em>People decide.</em></h2>
          </div>
          <div className="governance-role-grid">
            <article className="governance-role-card">
              <span className="governance-card-index">A / AUTHOR</span>
              <h3>Own the proposal</h3>
              <p>Authors explain the problem and evidence, disclose relevant interests, respond to material feedback, and remain accountable for the text they submit.</p>
            </article>
            <article className="governance-role-card">
              <span className="governance-card-index">B / REVIEWER</span>
              <h3>Test the proposal</h3>
              <p>Reviewers bring relevant expertise, document uncertainties and conflicts, and offer reasoned advice. A review panel does not privately substitute its decision for the community’s.</p>
            </article>
            <article className="governance-role-card">
              <span className="governance-card-index">C / PARTICIPANT</span>
              <h3>Shape the outcome</h3>
              <p>Everyone can contribute to public discussion. Reviewers bring relevant expertise; voting eligibility follows a separate, published pilot rule.</p>
            </article>
          </div>
        </section>

        <section className="governance-section governance-eligibility-section" aria-labelledby="eligibility-title">
          <div className="governance-section-heading">
            <div className="section-label"><span>03</span> PROPOSED PILOT ELIGIBILITY</div>
            <h2 id="eligibility-title">Open participation.<br /><em>A defined ballot roll.</em></h2>
            <p>Keep reading, commenting, and submitting evidence open to everyone. For a pilot ballot, use clear non-financial participation criteria without requiring a profession, employer, nationality, or public legal name.</p>
          </div>
          <div className="governance-eligibility-grid">
            <article>
              <span className="governance-card-index">01 / JOIN</span>
              <h3>Private account, public pseudonym</h3>
              <p>Use a verified contact method and a public pseudonym. Confirm the code of conduct, one-account-per-person commitment, and relevant conflict disclosures. Do not publish contact details.</p>
            </article>
            <article>
              <span className="governance-card-index">02 / PARTICIPATE</span>
              <h3>Take part before the ballot</h3>
              <p>Be active in the proposal discussion for at least 30 days and make one substantive contribution: a comment, evidence submission, or review. Publish the standard for what counts and offer accessible ways to participate.</p>
            </article>
            <article>
              <span className="governance-card-index">03 / SNAPSHOT</span>
              <h3>Freeze the roll in advance</h3>
              <p>Publish the eligibility count and freeze the voter roll 14 days before voting opens. Provide a confidential route to challenge an eligibility decision, with an appeal before the ballot starts.</p>
            </article>
          </div>
          <div className="governance-eligibility-note">
            <strong>Privacy and Sybil-resistance trade-off:</strong> a verified contact, waiting period, and human review can deter casual duplicate accounts, but cannot prove one person has only one account. For the first pilot, avoid government-ID collection, biometrics, or public identity checks; describe the limit honestly and provide a confidential challenge process. Decide separately whether a stronger, privacy-preserving uniqueness credential is necessary.
          </div>
        </section>

        <section className="governance-rule-panel" aria-labelledby="guardrails-title">
          <div>
            <div className="section-label"><span>04</span> DECISION GUARDRAILS</div>
            <h2 id="guardrails-title">No surprises<br /><em>at the ballot.</em></h2>
          </div>
          <ul>
            <li><strong>Publish the rules first.</strong> The electorate, quorum, approval threshold, ballot text, and voting period are visible before the vote opens.</li>
            <li><strong>Keep expert review distinct.</strong> Reviewers assess evidence and consequences; their advice is published alongside author responses.</li>
            <li><strong>Make conflicts actionable.</strong> Disclosures are visible, and any recusal rule is defined before deliberation and applied consistently.</li>
            <li><strong>Appeal process failures.</strong> Participants can challenge a missed step, eligibility error, or tally problem through a published route.</li>
            <li><strong>AI assists, never decides.</strong> Summaries and analysis link to their sources, can be corrected, and do not count as votes or consensus.</li>
          </ul>
        </section>

        <section className="governance-section governance-ballot-section" aria-labelledby="ballot-defaults-title">
          <div className="governance-section-heading">
            <div className="section-label"><span>05</span> PROPOSED PILOT BALLOT DEFAULTS</div>
            <h2 id="ballot-defaults-title">Seek agreement first.<br /><em>Vote if needed.</em></h2>
            <p>A ballot is a fallback after the group has made a serious effort to resolve objections. These proposed numbers are a starting point for the pilot, not rules currently in force.</p>
          </div>
          <div className="governance-ballot-grid">
            <article className="governance-ballot-card">
              <span className="governance-card-index">QUORUM / PROPOSED</span>
              <h3>Half of eligible voters</h3>
              <p>At least 50% of the electorate, rounded up, must cast a Yes or No vote. Abstentions are reported separately and do not count toward quorum.</p>
            </article>
            <article className="governance-ballot-card">
              <span className="governance-card-index">APPROVAL / PROPOSED</span>
              <h3>Two-thirds in favour</h3>
              <p>At least two-thirds of valid Yes or No votes must support adoption. Abstentions are excluded from this calculation and shown in the public result.</p>
            </article>
          </div>
          <div className="governance-ballot-example">
            <span className="governance-card-index">EXAMPLE / 20 ELIGIBLE VOTERS</span>
            <p>At least 10 must cast Yes or No for quorum. If exactly 10 do, at least 7 must vote Yes for the proposal to pass.</p>
          </div>
          <div className="governance-ballot-note">
            <strong>Before opening a ballot:</strong> publish and lock the eligible electorate, final text, ballot wording, timetable, and decision rules. If quorum or the approval threshold is not met, the proposal is not adopted and returns for discussion or revision. The rules are not changed after the result is known.
          </div>
        </section>

        <section className="governance-section" aria-labelledby="open-questions-title">
          <div className="governance-section-heading">
            <div className="section-label"><span>06</span> QUESTIONS FOR THE PILOT</div>
            <h2 id="open-questions-title">Some safeguards still need<br /><em>community input.</em></h2>
            <p>The voter model, quorum, and threshold above are proposed for discussion. Before a real pilot, participants still need to decide the assurance level, appeals, and practical timelines. Voting power should not be bought or transferred.</p>
          </div>
          <div className="governance-open-grid">
            <article>
              <span>DECISION 01</span>
              <h3>How much identity assurance is enough?</h3>
              <p>Decide whether the low-data pilot checks above are proportionate, or whether stronger proof of uniqueness is necessary. Set a privacy and appeal standard before selecting any credential provider.</p>
              <b>OPEN · TO DECIDE BEFORE THE PILOT</b>
            </article>
            <article>
              <span>DECISION 02</span>
              <h3>How can a process be challenged?</h3>
              <p>Define who hears an appeal, what evidence is considered, how quickly it is handled, and when a decision must be paused or rerun.</p>
              <b>OPEN · TO DEFINE BEFORE THE PILOT</b>
            </article>
            <article>
              <span>DECISION 03</span>
              <h3>How long should each stage take?</h3>
              <p>Set realistic discussion, review, and voting periods that allow global participation while keeping the process moving.</p>
              <b>OPEN · TO DEFINE BEFORE THE PILOT</b>
            </article>
          </div>
        </section>

        <section className="governance-pilot" aria-labelledby="pilot-title">
          <div className="governance-pilot-copy">
            <div className="section-label"><span>07</span> FIRST PILOT / ILLUSTRATIVE SCOPE</div>
            <h2 id="pilot-title">Incident reporting<br /><em>for deployed AI.</em></h2>
            <p>A focused starting point: explore a common way for organizations to record, escalate, and learn from material AI incidents.</p>
            <Link href="/proposals/incident-reporting-for-ai-systems">Review the illustrative concept <span aria-hidden="true">→</span></Link>
          </div>
          <div className="governance-pilot-note">
            <span className="governance-card-index">WHY START HERE</span>
            <p>The topic has practical safety value and invites legal, technical, operational, and affected-community perspectives. It can test the proposal workflow without claiming to settle every sector’s reporting obligations.</p>
            <p><strong>Still to scope:</strong> incident severity, privacy protections, evidence handling, escalation roles, and the relationship to existing legal duties.</p>
            <span className="prototype-badge">Pilot topic proposed · no live activity</span>
          </div>
        </section>

        <div className="governance-closing">
          <span className="governance-card-index">BEFORE ANY BALLOT</span>
          <p>The governance rules, proposal text, evidence, review reports, material objections, conflicts, and appeal route should be available for public inspection.</p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
