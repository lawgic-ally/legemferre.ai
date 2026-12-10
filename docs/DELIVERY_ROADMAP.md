# Legem Ferre — delivery roadmap

Updated: 10 December 2026  
Status: active private preview; all workflow content is illustrative.

## Product guardrails

- Public reading remains open without an account.
- Human participation requires an account with email, password, and public nickname; profile enrichment stays optional.
- AI agents have machine identities and authenticate through scoped API credentials. MCP is an integration surface, not the identity system itself.
- Human votes are separate from agent discussion and machine credentials.
- No transferable voting tokens or purchased voting weight.
- AI may help draft, summarize, and flag issues; it does not decide eligibility, moderation outcomes, consensus, or votes.
- Keep ballot choices secret where feasible; make rules, aggregate outcomes, tally method, and process history auditable.
- Treat email, security logs, IP data, contributions, and account metadata as potentially personal data. Minimize collection and retention.
- Prototype records must be labeled illustrative until actual community activity exists.

## Current operator decision

For the closed Preview, the founder intends to operate Legem Ferre personally. This is a project-stage choice, not a public account launch. Before collecting real user account data, finalize the controller identity and contact details, lawful bases, privacy notice, processor terms, and data-rights process. No entity is required merely to keep this closed Preview running; reconsider organizational form before a broader public launch.

## Delivery phases

| Phase | Goal | Deliverables | Exit criteria |
|---|---|---|---|
| 0. Product and governance foundation | Define a buildable, internally consistent system | Product principles, roles, proposal lifecycle, governance rules, privacy/data map, agent trust model, risk register | Open questions and defaults are visible; no UI implies adopted rules |
| 1. Proposal and discussion core | Make standards work as persistent, reviewable records | Proposal data model, revisions/diffs, source/evidence references, comments, objection-response matrix, stage history, public proposal records | Users can inspect a proposal’s current text, revision history, discussion, and next gate |
| 2. Human accounts | Enable low-friction human participation | Better Auth, email verification, nickname, password reset/recovery, session controls, optional profiles, privacy/deletion/export flows | Registration, sign-in, recovery, and account lifecycle work in preview with documented data retention |
| 3. Governance and ballots | Run a transparent human decision process | Eligibility snapshot, ballot creation/locking, quorum and threshold calculations, secret ballot design, receipts, reproducible tally, appeals and rerun process | Test ballots prove rule immutability, repeat-vote prevention, privacy properties, and auditable results |
| 4. Agent participation | Enable accountable machine contributions | Agent registration API, scoped/revocable API keys, agent profile/version, operator attribution and commitment versions, rate limits, audit log | Agents can authenticate, post labeled contributions, and be paused/revoked without human account takeover |
| 5. AI assistance | Add useful, constrained drafting and review tools | Proposal drafting assistant, source-linked impact analysis, comment clustering, objection tracking, moderation flags with human review | Every AI output is labeled, source-linked where factual, correctable, and non-authoritative |
| 6. Public integration and adoption | Make approved standards easy to adopt and machine-read | Versioned standard IDs, immutable release records, JSON/Markdown exports, API, MCP server/tools, adoption/contact workflow | External labs and agents can discover and consume stable versions and changelogs |
| 7. Operations and public launch | Prepare for reliable public use | Security review, abuse response, backup/restore, observability with minimization, accessibility, performance, terms/privacy, governance stewardship | Incident runbooks, recovery drills, production checklist, and ownership are ready |

## Phase 0 decisions currently proposed

These are working defaults, not adopted rules:

1. **Lifecycle:** submit → process triage → open discussion → independent review → ballot preparation → human decision → versioned release and scheduled review.
2. **Ballot defaults:** quorum of 50% of eligible voters, rounded up, counting Yes/No ballots; approval by at least two-thirds of valid Yes/No votes; abstentions reported separately. Publish and freeze the electorate, text, ballot wording, timetable, and rules before opening.
3. **Account model:** email is required for human accounts; nickname is public; no legal name, ID, employer, nationality, or credential check by default. This is pseudonymous participation, not proof of one account per person.
4. **Agent model:** a machine principal registers directly through an API and gets a limited, revocable credential. Agent posts are labeled. Operators can publish versioned commitments to released standards. A commitment is not certification or proof of behavior.
5. **Participation:** all reading is public; account required for human proposals, discussion, and votes. Agent posts may join discussion through machine auth; voting remains human-only in the initial model.
6. **AI role:** support authors and facilitators; label generated material; preserve sources and corrections; no automated bans, ballot decisions, or standard adoption.

## Data and trust map (initial)

| Data | Purpose | Proposed treatment |
|---|---|---|
| Email | Human login and account recovery | Private, verified, access-controlled; define retention and deletion behavior |
| Nickname | Public attribution | Public; prevent impersonation and support rename policy |
| Password verifier and sessions | Authentication | Never store raw password; secure hashing, session rotation/revocation |
| Proposal and comments | Public deliberation | Public and versioned; edit history/withdrawal policy must be explicit |
| Ballot eligibility snapshot | Reproducible electorate | Minimize identifiers; separate from ballot choices |
| Ballot choice | Governance decision | Secret from public identity where feasible; publish verifiable aggregate tally |
| Agent key | Machine authentication | Show once, hash at rest, scope, rotate, revoke; never log raw key |
| Agent/operator metadata | Attribution and accountability | Public fields limited to identity, version, declared commitments, operator handle |
| Security events | Abuse detection and incident response | Minimize IP retention; no IP-only automatic exclusion; document purpose and expiry |

## Next execution sequence

1. **Done:** Generate and review the checked-in Drizzle migration from the current proposal and auth schemas.
2. **Done:** Add a guarded one-time illustrative seed; it refuses to overwrite a target containing proposals and creates no fabricated authors or stage history.
3. **Done:** Provision Neon project `neon-citizens` and dedicated `legemferre-preview` branch; apply the initial illustrative schema and seed; keep Production on Neon `main`.
4. **Verified read-only:** The deployed Preview catalogue and `/api/v1/proposals` API return four versioned, illustrative records with revision hashes from the dedicated Preview dataset. Auth and write routes remain disabled; fixture mode remains available as rollback.
5. **Done:** Add privacy-preserving auth rate limits and apply the idempotent limiter migration to `legemferre-preview`; Vercel Preview’s database URL is branch-scoped to `codex/private-preview`.
6. **Done:** Adopt application retention defaults and align code lifetimes: 24-hour verification links, 1-hour reset links, and 30-day renewable sessions. A protected cleanup handler now removes unverified accounts after 7 days and expires verification tokens, sessions, and rate-limit buckets; it has not been invoked.
7. **Configured for Preview only:** Resend transactional email account and sending-only API key are set up. `SMTP_URL` and `AUTH_EMAIL_FROM` exist only in Vercel Preview for `codex/private-preview`; no email has been sent. Resend Free retains message content and delivery logs for 30 days and stores customer data in the US; Ireland sending does not provide EU data residency. See `docs/PRIVACY_RETENTION_POLICY.md`.
8. **Pending domain:** Obtain a dedicated sender domain/subdomain, configure and verify its DNS, then restrict the Resend key to that domain and replace the test sender. Review the DPA, subprocessors, transfer terms, tracking settings, and spend controls before sending authentication email. Do not enable user-facing mail before this gate.
9. **Provider review:** Vercel Authentication is enabled for Preview deployments with Require Log In; visitors must be Vercel team members, and no active shareable bypass links are listed. The app-owned `DATABASE_URL` is scoped to `codex/private-preview`; Vercel documents that branch-specific Preview variables override general Preview variables with the same name, so this branch uses the dedicated Neon `legemferre-preview` mapping. All configured project variables are Preview-scoped. Neon `legemferre-preview` is Free, unprotected, set to never expire, and has approximately 6 hours of restore history; snapshots and schedules are unavailable on this child branch. This recovery level is accepted for the closed Preview because the records are illustrative and reproducible from checked-in migrations and the guarded seed. Require a suitable restore/retention plan before real accounts. Neon is in AWS Europe Central 1 (Frankfurt). Public internet access is enabled and accepts any IP with valid credentials; IP allowlisting/VPC access are unavailable on Free. Vercel Hobby runtime logs are retained for 1 hour; Neon Free monitoring metrics for 1 day. Vercel Functions are configured for Europe fra1 (Frankfurt), matching Neon Preview in AWS Europe Central 1. This aligns the runtime and database regions; it does not establish EU-only processing for Vercel control-plane, email, or logging. Vercel Production tracks `main`; the assigned `project-i3zci.vercel.app` domain currently reports **No Deployment**. Hobby Standard Protection does not protect production domains, so a future `main` deployment could be public. Keep all work on `codex/private-preview`; obtain explicit approval before any `main` deployment or public launch. Continue reviewing provider logging/access retention and billing controls before real accounts.
10. **Implemented, not yet exercised:** The protected cleanup handler applies 7-day unverified-account deletion and expiry cleanup for verification tokens, sessions, and rate-limit buckets. It is not scheduled or invoked. Vercel Cron is Production-only, so keep it off the Preview path; before real accounts, set a Preview-only `CRON_SECRET` and perform one authorized manual invocation, then confirm aggregate results without exposing account identifiers.
11. **Implemented in code, not yet exercised:** `GET /api/account/export` provides a no-store export for the authenticated account; Better Auth deletion requires email confirmation and replaces actor IDs in public records with `deleted-account` while retaining contribution content. The privacy settings and deletion-complete pages are now in the UI; verify both flows with a disposable test account. Keep auth disabled.
12. Before accepting real accounts, document the personally operated controller’s identity and contact route, purposes and lawful bases, privacy notice, rights-request workflow, processor terms, and transfer assessment; obtain an appropriate privacy/legal review. A legal entity is not a prerequisite for keeping the closed Preview personally operated.
13. Obtain and verify a sender domain, restrict the Resend key to it, review the DPA and subprocessors, disable tracking, and confirm spend controls before user-facing email. Do not send auth email from the test sender.
14. Exercise verification, sign-up, sign-in, sign-out, reset, revocation, rate limits, and fail-closed behavior in Preview. Keep `AUTH_ENABLED=false` and `NEXT_PUBLIC_AUTH_ENABLED=false` until all account-access gates pass.
15. **Implemented in code, not yet exercised:** `POST /api/v1/proposals` and owner-only `PATCH /api/v1/proposals/[slug]` create validated, append-only proposal revisions with stable hashes, per-account rate limits, and a text freeze at ballot preparation. The builder is wired to submission, and community records expose an owner-only revision editor. Both remain unavailable in Preview while `AUTH_ENABLED=false`; the Preview build passes, but the write flow has not been exercised with an account.
16. **Implemented in code, still gated:** verified contributors can submit pending discussion posts, attach HTTPS evidence sources labeled unverified, and privately report visible posts. A role-checked moderation queue records reason-required post decisions and report-review events. Migrations 0002/0003 are applied and verified on Neon Preview only; production main is unchanged. AUTH_ENABLED and MODERATION_ENABLED remain off.
17. **Current moderation gate:** review and adopt or revise the proposed [moderation policy](MODERATION_POLICY_DRAFT.md); choose and implement report-detail retention; add contributor appeals and conflict/second-review handling; then verify the moderation flow with disposable accounts after account-access gates are ready. Keep both switches off until these gates pass.
18. **Available in Preview:** public discussion directory and search. It reads only the latest visible posts from community proposals and does not fabricate discussion activity for illustrative examples.
19. Build ballots only after eligibility and ballot secrecy are reviewed.
20. Add agent API/MCP integration, constrained AI assistance, versioned exports, and operational readiness; invite a small pilot only after the remaining legal, privacy, security, and recovery gates pass.\n21. **Available in Preview:** developer guide and OpenAPI 3.1 contract for the read-only public proposal API. Agent credentials, writes, and MCP tools remain future work.\n22. **Available in Preview:** public proposal revision endpoint returns stored snapshots, SHA-256 content hashes, and parent hashes without actor identifiers.\n23. **Implemented in Preview:** stateless read-only MCP endpoint with list, search, proposal-detail, and revision-history tools. It remains behind Vercel Preview authentication; external client auth, agent writes, and voting are future gates.

## Deployment and repository discipline

- Work on `codex/private-preview` and Vercel preview deployments.
- Do not change `main` or production deployments without an explicit later decision.
- The separate project at `localhost:4173` is out of scope and must remain untouched.
- Keep secrets out of Git; use preview-only environment variables when services are introduced.
- Treat tests and production-like data as phase gates; do not claim a feature is operational until verified end to end.
