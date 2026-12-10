# Discussion moderation policy — working draft

Status: proposed for review; not adopted  
Applies to: human discussion posts and reports in the closed Preview  
Decision authority: named human moderators only

This draft defines a narrow process for keeping proposal discussions usable and protecting people from exposure of sensitive information. It does not moderate viewpoints, political positions, criticism of Legem Ferre, or disagreement with a proposed standard.

## Report reasons

A signed-in reader may privately flag a visible post as:

- **Abuse or harmful conduct:** targeted harassment, credible threats, or repeated disruptive conduct.
- **Private or sensitive information:** personal information posted without a clear, legitimate need or consent.
- **Off-topic:** content that does not materially relate to the proposal or its deliberation.
- **Other concern:** the reporter explains the concern in brief.

A report is a request for human review, not a finding that a rule was broken. Duplicate reports from the same account on the same post are not accepted.

## Moderator actions

A moderator reviews the post and surrounding proposal context, records a concise reason, and may:

1. Publish a pending post.
2. Hide a visible or pending post from public discussion.
3. Mark a report under review, dismiss it with a reason, or record that follow-up action was taken.

A hidden post keeps its history in the private database and no longer appears in the public discussion view. A moderator must not rewrite a contributor's words. Corrections require a new version that preserves the earlier record. Decisions are recorded as append-only events; account deletion may anonymize the moderator identifier.

For urgent privacy or safety concerns, moderators should hide the material promptly and assess whether the retained content also needs restricted handling. The current implementation does not offer a secure attachment workflow or a data-subject request channel; do not ask reporters to submit highly sensitive evidence through the report form.

## Fairness and conflicts

- Apply the same criteria regardless of the contributor's viewpoint, role, employer, nationality, or position on AI policy.
- Record reasons that refer to the reported content and the applicable criterion.
- A moderator with a personal or organizational conflict should recuse and record the recusal.
- When feasible, a contested decision should be reviewed by a second moderator who did not make the initial decision.
- Contributors should be able to request reconsideration through an account-linked route before real participation opens. The current Preview does not implement appeals; this remains a launch blocker.
- AI may help group duplicate reports or flag material for human attention. It may not publish, hide, dismiss, or otherwise decide a report.

## Privacy and recordkeeping

Reports and reporter details are private to the moderation function. Do not disclose reporter identity to the public or to the reported contributor by default. Access is limited to authenticated accounts on the server-side moderator allowlist. Do not copy report details into public comments, email, analytics, or ordinary logs.

**Proposed retention default for review:** delete report free-text details 180 days after the latest recorded review action; retain only the minimal decision metadata needed for accountability. This is a proposal and is not implemented. Before participation opens, decide whether the period is necessary, determine how a pending or reopened report affects it, and implement/test the cleanup and account-rights behavior.

The moderation API currently keeps private report details and event history without automatic expiry. It anonymizes actor identifiers when an account is deleted, but anonymization is not the same as deletion. Do not enable real accounts until a retention period and the request/appeal workflow are settled.

## Transparency

Before adoption, publish the final rule, version it, and make changes prospective. The proposed public transparency report would aggregate counts of reports and actions by period, without exposing reporter identities or unreviewed content. Individual report text and pending reports remain private.

## Implementation status

Implemented behind disabled flags: private reports, deduplication per reporter/post, reason-required moderator decisions, append-only decision events, account export of a user's own reports, and account-deletion anonymization.

Not implemented: appeals, conflict disclosures, second-moderator review enforcement, report-detail expiry, aggregate transparency reporting, and emergency sensitive-content handling. These should be completed or explicitly scoped out before accepting real accounts.
