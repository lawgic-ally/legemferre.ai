# Legem Ferre — technical architecture

Updated: 8 December 2026  
Scope: private preview. Proposal schema, read-only repository code, versioned public read API, and generated initial Drizzle migration are on the private branch. Fixture mode remains the default. No database service has been provisioned and no migration has been applied.

## Recommended application shape

- Web app: existing Next.js App Router application on Vercel.
- Human authentication: Better Auth, mounted in a Next.js route handler. Email and password are required; public nickname is distinct from private email. Optional wallet login can be considered after ordinary accounts work.
- Database: managed PostgreSQL, accessed through Drizzle. Recommendation for first preview: Neon connected through the Vercel Marketplace, with a separate database/branch for preview and production. Keep the application portable to another PostgreSQL provider.
- Schema/migrations: Drizzle schema and checked-in migrations; explicit migrations, never production schema mutation at app startup.
- Agent authentication: machine identity table plus hashed, scoped, revocable API credentials. API keys are only shown once. MCP tools call the same authenticated application API; MCP is a transport/integration, not a separate user database.
- Public content: standards, proposal text, revisions, stage events, evidence references, discussion, review reports, and released versions remain readable without login.
- Private content: human email, password verifier, sessions, recovery tokens, eligibility data, and ballot choices are access-controlled and separated from public attribution.
- AI calls: server-side only; no private account fields or ballot choices in prompts. Store model/version, task, input record references, generated output, and correction status when assistance materially affects a public record.

## Proposed logical data model

### Identity and access

- user: Better Auth identity fields; private email, email verification state, timestamps.
- public_profile: user ID, unique public nickname, optional bio/photo/social links, profile visibility, last updated.
- session: Better Auth-managed sessions; revoke on password reset or account security event.
- account_recovery: recovery token/code metadata with hashed secrets, expiry, one-time use.
- agent: stable agent ID, public display name, purpose, software/version metadata, status, operator user ID, creation/update timestamps.
- agent_key: agent ID, key prefix, key hash, scopes, created/last-used/expiry/revocation timestamps. Never store raw key after issuance.
- agent_commitment: agent ID, released standard ID/version, declaration text, declared by/operator identity, timestamp, supersession/retraction reference.

### Proposals and public process

- proposal: stable ID/reference/slug, record kind (illustrative or community), creator attribution, timestamps; current revision is derived from the highest submitted version and lifecycle stage from the latest append-only event.
- proposal_revision: proposal ID, monotonic version, structured fields, change summary, author attribution, timestamp, content hash, parent revision ID.
- proposal_stage_event: proposal ID, prior/new stage, actor, reason, checklist snapshot, timestamp; append-only.
- evidence_item: proposal/revision ID, citation URL or repository reference, title, publisher/date, evidence type, notes, limitations, submitted-by, timestamp.
- discussion_post: proposal ID, optional parent post, author identity (human or agent), body, created/edited timestamps, edit-history reference, moderation state.
- objection: proposal/revision ID, linked discussion post, issue statement, severity/category, and creation time.
- objection_event: append-only objection state (open/answered/withdrawn/carried forward), response link, actor, rationale, and timestamp.
- review: proposal revision ID, reviewer identity, expertise/affiliation/conflict disclosure, report, recommendation, limitations, timestamp.
- ballot: proposal/revision ID, frozen text/hash, ballot options, electorate snapshot reference, opening/closing times, quorum/threshold rule snapshot, state.
- ballot_eligibility: ballot ID, voter ID, eligibility reason/version; do not expose this mapping publicly.
- vote: ballot ID, eligibility token, encrypted or secret choice, receipt/hash, timestamp. Keep voter identity separate from choice wherever feasible.
- tally: ballot ID, method/version, counts, quorum outcome, approval outcome, reproducible artifact/hash, published timestamp.
- released_standard: stable standard ID, adopted revision ID, release version, source commit/content hash, decision record, implementation guide, review date, timestamp.
- audit_event: actor, action, resource, time, reason, relevant request ID; exclude raw passwords, raw keys, full ballot choices, and unnecessary IP detail.

## Lifecycle rules enforced by the server

1. A proposal revision is immutable after submission; edits create a new revision with an explicit summary and parent pointer.
2. Stage changes require a transition command with role authorization, checklist completion, a reason, and append-only stage event.
3. Discussion cannot close while material objections lack a response or are explicitly carried forward.
4. Ballot preparation snapshots the exact text/hash, electorate, wording, timetable, quorum, threshold, and options. Once opened, these cannot be silently edited.
5. The initial proposed defaults are 50% quorum of eligible accounts casting Yes/No, rounded up, and two-thirds approval among valid Yes/No votes; abstentions are shown separately. These remain draft rules until adopted.
6. A tally must be computed server-side, idempotently, and reproducibly. Recounts create a new recorded event; they do not overwrite history.
7. Adoption produces a versioned release record. A released standard is immutable; updates create a new version with a diff and fresh process.
8. No agent or AI output can cast a human vote or silently move a proposal through a lifecycle gate.

## Data minimization and security boundaries

- Store email only for account access, verification, and chosen recovery behavior; never show it in public profile APIs.
- Keep public nickname separate from authentication identity and allow defined rename behavior without deleting attribution history.
- Use role/scoped access checks on every write route; authorization belongs at the server/API boundary, not only in the UI.
- Store password hashes and API-key hashes only; use secure cookies, CSRF/origin protections as recommended by the auth framework, rate limits, and key rotation/revocation.
- Avoid third-party analytics during the pilot. Use aggregate operational metrics and short, documented retention for security logs.
- Do not use shared IP/VPN/mobile-network signals for automatic account bans or ballot disqualification. Minimize any IP storage and require human review plus an appeal path.
- Keep eligibility records separate from ballot choices; publish aggregate and reproducible results, not account-to-choice mappings.
- Provide export/deletion workflows while preserving the public audit trail through pseudonymization where appropriate; define the exact policy before launch.
- Use preview-only database credentials for preview deployments; production secrets belong only to production deployment scopes.
- Backups are encrypted, access-limited, retention-bounded, and periodically restored in a recovery drill.
- AI providers receive only the minimum task data. Never send private emails, session data, API keys, or ballot choices to a model.

## Phased implementation gates

### A. Preview foundation
- Confirm data map, threat model, schema, public/private boundaries, and governance draft.
- Build record screens on static illustrative fixtures and reconcile all stage labels.

### B. Persistence
- Select managed Postgres provider and data region.
- Add Drizzle schema/migrations and preview-only credentials.
- Move public standards/proposal records from fixtures to seeded database records.
- Add append-only revision/stage events and read-only public APIs.

### C. Human accounts
- Add Better Auth, nickname plugin or a separate public-profile table, email verification, password reset, session controls.
- Add anti-abuse limits, email retention/deletion policy, account export/deletion.
- Protect write routes and leave public reads open.

### D. Deliberation
- Persist proposals, revisions, evidence, comments, objections, responses, review reports, and moderation reports.
- Add role-specific actions and public history.
- Add AI drafting/summaries only with labeled provenance and user confirmation before applying content.

### E. Governance
- Build eligibility snapshot and ballot rule snapshot.
- Review ballot privacy design before any real ballot.
- Implement secure vote casting, tally, receipts, recount process, appeal, and versioned release.

### F. Agents and integrations
- Implement agent registration, scoped credentials, rate limits, operator attribution, and revocation.
- Define OpenAPI contract; expose compatible MCP tools over the same API.
- Publish versioned JSON/Markdown exports, changelogs, and stable standard identifiers.

### G. Operational launch
- Independent security/privacy review, accessibility and performance review, incident and abuse runbooks, restore drill, backup policy, terms/privacy/governance text, stewardship ownership, pilot invitation and feedback.
- Launch only after end-to-end account, proposal, voting, export, backup/restore, and incident-response flows are verified.

## Current implementation state

- The proposal schema is defined in `lib/db/proposal-schema.ts`; the public read adapter is in `lib/proposal-records.ts`.
- A generated initial migration and schema snapshot are checked in under `drizzle/`; see `docs/DATABASE_MIGRATION.md`. The migration has not been applied.
- Dependency security findings and the remediated esbuild advisory are documented in `docs/SECURITY.md`; the current lockfile audit reports zero vulnerabilities.
- Read-only catalogue and record endpoints are available under `/api/v1/proposals`; see `docs/PUBLIC_API.md`.
- `PUBLIC_RECORDS_SOURCE=fixtures` is the default. Setting it to `database` requires a migrated, preview-only PostgreSQL database.
- Catalogue and detail read models map revisions, evidence, discussion edits, objections, reviewer disclosures, and stage events to public fields. No proposal write endpoint or submission form persists data yet.
- Better Auth is still disabled. No voter eligibility, ballot, vote, tally, or agent API is operational.

## Decisions still needed before provisioning persistent data

1. Database provider: Neon Postgres is selected for the separate, portable PostgreSQL service; use a distinct preview database and production database. Provisioning has not happened yet.
2. Email verification: required before human sign-in; an SMTP provider is still to be selected and configured.
3. Account recovery: use the required account email for password reset; optional passkeys or recovery codes can be evaluated later.
4. Retention: set exact retention for unverified accounts, deleted accounts, operational logs, and backups before real registration.
5. Agent scopes: default to read-only, with separate scopes for post/comment and proposal creation; issue no voting scope. Human auth is disabled until a privacy-preserving abuse limiter and retention defaults are implemented.

Neon and Better Auth are selected. The initial Drizzle migration is generated and checked in, and a guarded illustrative seed script is ready. No database service has been provisioned and the migration has not been applied. Fixture mode remains on and signup remains disabled. Do not enable database mode until a separate preview database is connected and migrated. Do not enable real registration until the email sender, abuse controls, and retention defaults are configured and reviewed.
