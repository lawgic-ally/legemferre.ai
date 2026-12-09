# Preview database migration

Updated: 9 December 2026  
Status: the initial schema is present in the Neon preview database; the auth abuse-control migration is a separate pending step.

## Initial schema

`drizzle/0000_legemferre_initial_schema.sql` creates Better Auth persistence tables and the append-only proposal, revision, evidence, discussion, objection, review, and lifecycle tables. The current preview database contains clearly labeled illustrative records only.

## Auth rate-limit migration

Before enabling account access, apply `drizzle/0001_auth_rate_limit.sql` to the dedicated Neon preview database only. It creates a table containing keyed digests, counters, and expiry timestamps; it does not store raw IP addresses or email addresses. The migration is idempotent. Verify the table exists afterward. Keep this table out of any production database until a separate production deployment is approved.

## Local generation and review

The initial database schema is managed by Drizzle. The rate-limit table is deliberately maintained with a small explicit SQL migration because the limiter uses a direct atomic PostgreSQL upsert and its stored digest fields are not part of the application record model. When adding further limiter changes, update the SQL and this documentation together.

Never put credentials in the repository or use a production URL for this preview workflow.

## Seed data constraints

The seed hash uses the canonical version 1 rule defined in `docs/PROPOSAL_RECORD_SPEC.md`. The guarded seed copies only when every source record is labeled illustrative, wraps inserts in a transaction, and refuses to run if the target already contains any proposal.

Illustrative fixture records may be copied into an empty preview database to exercise the read model. Do not invent authors, evidence, comments, objections, reviews, votes, or stage changes. The seed marks records `record_kind='illustrative'`, uses an explicitly synthetic actor label, and refuses to run if the target database already contains proposals. A fixture stage shown in the prototype is presentation-only unless a real, attributable stage event exists.

## Not enabled by these migrations

- Human registration or sign-in.
- Proposal submission, edits, discussion writes, ballots, or votes.
- Agent registration or machine credentials.
- Blockchain anchoring or token voting.
