# Preview database migration

Updated: 8 December 2026  
Status: initial Drizzle migration is generated and checked in; it has not been applied to any database.

## What the first migration creates

`drizzle/0000_legemferre_initial_schema.sql` is generated from `lib/db/schema.ts` and `lib/db/proposal-schema.ts`. It creates the Better Auth persistence tables and the append-only proposal, revision, evidence, discussion, objection, review, and lifecycle tables. It contains no sample rows and does not enable registration or writes.

## Local generation and review

After changing a Drizzle schema:

1. Run `npm ci` to install the pinned dependency tree.
2. Run `npm run db:generate` and inspect the SQL and snapshot diff.
3. Commit the SQL, `drizzle/meta/_journal.json`, and matching snapshot together.
4. Apply migrations only to the intended database with `npm run db:migrate`.

The generator needs a syntactically valid `DATABASE_URL` in the environment because it is present in `drizzle.config.ts`; schema generation does not connect to that database. Never put credentials in the repository or use a production URL for this preview workflow.

## Preview cutover gates

Before applying this migration, provision a dedicated Neon preview database and add its URL to the Vercel Preview environment only. Confirm that the URL is not shared with the existing `localhost:4173` app or a production database. Then apply the migration, seed only clearly labeled illustrative records, and inspect the public site and API while `AUTH_ENABLED=false` and all write endpoints remain unavailable.

Only after the database-backed read-only site has been reviewed should `PUBLIC_RECORDS_SOURCE=database` be set in the Preview environment. Keep the fixture default in code so other environments do not silently require a database.

## Seed data constraints

The seed hash uses the canonical version 1 rule defined in `docs/PROPOSAL_RECORD_SPEC.md`. Run the guarded seed with `DATABASE_URL`, `PREVIEW_SEED_SOURCE_URL` pointing to the private preview `/api/v1/proposals` endpoint, and `PREVIEW_SEED_CONFIRM=seed-illustrative-records`. Example: `npm run db:seed:preview`. The script copies only when every source record is labeled illustrative, wraps inserts in a transaction, and refuses to run if the target already contains any proposal.

Illustrative fixture records may be copied into an empty preview database to exercise the read model. Do not invent authors, evidence, comments, objections, reviews, votes, or stage changes. The seed marks records `record_kind='illustrative'`, uses an explicitly synthetic actor label, and refuses to run if the target database already contains proposals. A fixture stage shown in the prototype is presentation-only unless a real, attributable stage event exists.

## Not enabled by this migration

- Human registration or sign-in.
- Proposal submission, edits, discussion writes, ballots, or votes.
- Agent registration or machine credentials.
- Blockchain anchoring or token voting.
