# Privacy and retention policy for account preview

Updated: 10 December 2026  
Status: adopted implementation defaults for private Preview; provider account and DNS setup remain pending. Recheck before accepting real accounts.

This policy records the current implementation target and provider-specific facts. It is an engineering policy, not legal advice or a guarantee of GDPR compliance. Legem Ferre remains responsible for choosing and documenting its lawful basis, giving users the required privacy information, handling rights requests, and assessing the processing and any international transfers.

## Data minimization

- Public browsing does not require an account.
- Human accounts require only a private email address, a public nickname, and a password. Do not request legal name, phone number, government ID, precise location, or professional credentials for initial access.
- Optional profile fields and linked social accounts remain optional and should be introduced only with a clear purpose and deletion control.
- Store no raw IP address or user-agent in account/session records. The abuse limiter stores keyed network/email digests with counters and expiries as documented in `AUTH_IMPLEMENTATION.md`; treat these digests as pseudonymous personal data.
- Resend is used only for transactional verification and password-reset email. Do not use contact lists, broadcasts, open/click tracking, or inbound inbox features for auth.
- Never place authentication secrets, email addresses, or connection strings in source control, analytics, application logs, or public error messages.

## Application retention defaults

| Data | Retention / behavior |
| --- | --- |
| Unverified account | Delete 7 days after creation; allow the user to request a fresh verification link. A protected cleanup handler now exists; verify an authorized cleanup invocation before any real account access. |
| Verification token | Single use; 24-hour expiry; delete after use or expiry cleanup. |
| Password reset token | Single use; 1-hour expiry; delete after use or expiry cleanup. |
| Active session | 30-day maximum lifetime with secure rotation; revoke on password reset, account deletion, and explicit sign-out. |
| Rate-limit buckets | 15 minutes for network buckets; 1 hour for email buckets; purge expired rows during requests and via scheduled cleanup if volume warrants it. |
| Deleted account | After an authenticated request and confirmation email, delete the account and cascaded sessions/linked identities; replace its actor IDs in public records with the neutral `deleted-account` label. Public contribution text and audit history remain. Provider backups may retain deleted rows for the documented provider period. |
| Account export | On-demand JSON download; served with `no-store` and not stored by the app. Includes account/profile data, session dates without tokens, authored public records, and the account's own private reports; omits password verifiers, session/verification/reset tokens, provider tokens, and rate-limit digests. |
| Auth/security application logs | Do not log request bodies, passwords, tokens, raw IP addresses, or email addresses. Retain minimized operational/security events for at most 30 days, then delete or aggregate. |
| Provider runtime logs and monitoring | Vercel Hobby runtime logs: 1 hour of log retention. Neon Free monitoring metrics: 1 day. These provider-level records are outside the app’s deletion controls. |
| Neon Preview branch | Observed Free-plan restore history: approximately 6 hours; no snapshots or snapshot schedule are available for this child branch. The branch is unprotected and set to never expire. Recovery therefore falls short of the former 7-day target; accounts remain disabled until a suitable recovery plan is reviewed. |

## Provider access and regional controls

Neon project `neon-citizens` is in AWS Europe Central 1 (Frankfurt). Its public internet endpoint is enabled and currently permits connections from any IP address with valid credentials. IP allowlisting and VPC access are unavailable on the current Free plan. This is acceptable only for the closed Preview with accounts disabled and secrets kept server-side; before real accounts, reassess network isolation or upgrade options and verify credential rotation/access procedures. Vercel Hobby runtime log retention is 1 hour; Vercel runtime log details can include request metadata such as user agent. Vercel Functions execute in Europe fra1 (Frankfurt), matching the Neon Preview database region (AWS Europe Central 1). This keeps the app-to-database runtime path within Frankfurt; it does not determine Vercel control-plane, email, or log processing locations.

## Resend retention and transfer facts

The selected Resend Free tier retains email and log data, including message content and delivery logs, for 30 days while the account is active. Resend states that backups persist for 7 days; after dashboard account deletion, account data is removed after 7 days and backup copies expire 7 days later. On service termination, remaining customer data may take up to 90 days to delete. Specific sent emails may be requested for earlier deletion through Resend support; there is no individual-email deletion API. Do not send sensitive information in auth email bodies beyond the one-time link and minimal instructions.

Resend states that customer data is stored in the United States. The Ireland (`eu-west-1`) sending region routes/sends email from Ireland but does not change storage location. Its DPA provides EU Standard Contractual Clauses and Resend also states that it participates in the EU-U.S. Data Privacy Framework. The DPA is in force for Resend accounts. These contractual transfer mechanisms support a transfer assessment; they do not automatically discharge the controller's obligations.

Sources reviewed 9 December 2026: [Resend GDPR and retention](https://resend.com/security/gdpr/), [Resend DPA](https://resend.com/legal/dpa), [Resend subprocessors](https://resend.com/legal/subprocessors), and [GDPR Regulation (EU) 2016/679](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/).

## Public deliberation record and account deletion

Discussion reports are private moderation records, not public contributions. The reporter can include up to 1,000 characters of details; reports are unique per account and post. Reporter identity and moderator actor IDs are replaced with `deleted-account` on account deletion, while report and decision history remains. Include this data in account export and review a specific retention period before opening participation. Proposal authorship, comments, reviews, and stage actions form a public accountability record and are not silently erased when an account is deleted. The implemented deletion hook replaces the account ID in those actor fields with the neutral `deleted-account` label, then Better Auth removes the account and cascaded auth records after confirmation. Public contribution text, versions, and hashes remain; users must not be promised anonymity for content intentionally made public, and content they themselves put into public text is not automatically scrubbed. Provide a contact route for exceptional legal or safety requests. Review the legal basis, exceptions, and rights handling before real participation.

## GDPR and provider review gates

Before accepting real accounts:

1. Identify the data controller and publish its name/contact details, purposes, lawful bases, retention periods, data-subject rights, complaint route, and US transfer information in a privacy notice.
2. Accept and retain the executed Resend DPA; review its subprocessors and change-notice process; document the transfer mechanism and a transfer-impact assessment where appropriate.
3. Vercel Authentication currently requires visitors to be logged in and a member of the project team; no active shareable bypass links are listed. Confirm Vercel and Neon access is limited to maintainers who need it, and review audit/access logs.
4. Inspect request, function, database, backup, and branch retention controls; record actual values and any non-configurable provider retention. Current provider observations: Neon Preview is on Free with approximately 6-hour point-in-time restore history; the child branch has no snapshots/schedule, is unprotected, and never expires. This is accepted for the closed Preview because its data is illustrative and reproducible from checked-in migrations and guarded seed. Require a suitable restore/retention plan before accepting real accounts. Vercel Preview deployments require login by a project team member; no shareable bypass links are listed. Vercel Production tracks `main`; the assigned production domain currently reports no deployment. On Hobby, Standard Protection does not protect production domains, so a future `main` deployment could be public. Keep production unchanged and require explicit approval before deploying `main` or launching publicly.
5. Vercel shows all configured project variables are Preview-scoped. The app-owned `DATABASE_URL` is branch-scoped to `codex/private-preview`; the Neon integration also supplies a general Preview `DATABASE_URL`. Vercel documents that branch-specific Preview variables override general Preview variables with the same name, so the `codex/private-preview` deployment resolves to the branch-specific mapping. No secret values were revealed. Production remains a separate environment and must not be pointed at this Preview branch.
6. Configure Resend on an isolated sender subdomain, select Ireland for sending where available, and disable open/click tracking, broadcasts, contacts, and inbox features.
7. Use a scoped API key, set a usage/budget alert where available, and confirm the free-plan limit and overage behavior before sending.
8. Implement account expiry/deletion and rights workflows; verify that logs and backups follow the documented limits.
9. Keep `AUTH_ENABLED=false` until these gates and the auth flow have been reviewed.

## Decision status

The account export endpoint and confirmation-based account deletion/anonymization hook are implemented in code but have not been exercised. Provider review on 10 December 2026 confirmed Vercel's visible variables are Preview-only, with an overlapping integration-provided Preview `DATABASE_URL`; Vercel's documented precedence makes the branch-specific `codex/private-preview` mapping take priority for this branch. Neon Preview is on Free with approximately six hours of restore history and no child-branch snapshots or schedule. The privacy settings and deletion-complete pages are present in code. Authentication and moderation remain disabled pending controlled test-account review, moderation policy and retention decisions, provider account/domain setup, actual provider-control review, and a suitable privacy notice. Moderation migrations 0002 and 0003 were applied only to Neon Preview branch legemferre-preview and verified on 10 December 2026; Neon production main was not modified. Resend's 30-day message/log retention and US storage are known provider limits. Reassess the policy if the service, plan, region, or applicable law changes.
