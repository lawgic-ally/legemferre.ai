# Database migration record

Updated: 10 December 2026  
Project: Neon `neon-citizens` (Frankfurt)  
Preview branch: `legemferre-preview` (`br-odd-dust-bhpddyak`)  
Production branch: `main`

The dedicated Preview branch uses manually reviewed SQL in Neon's SQL Editor. Do not run `drizzle-kit migrate` against it or production without first reconciling the Drizzle journal: earlier schema changes were applied manually, and the checked-in journal does not represent every applied migration.

| Migration | Purpose | Preview status | Production status |
| --- | --- | --- | --- |
| `0000_legemferre_initial_schema.sql` | Authentication and proposal records | Applied during initial Preview database setup | Not applied by this work |
| `0001_auth_rate_limit.sql` | Expiring HMAC rate-limit buckets | Applied to Preview | Not applied by this work |
| `0002_discussion_moderation.sql` | Private reports and moderation audit tables, checks, indexes, immutable triggers | Applied 10 December 2026 | Not applied |
| `0003_moderation_actor_anonymization.sql` | Permit only moderator ID anonymization within otherwise immutable audit rows | Applied 10 December 2026 | Not applied |
| `0004_agent_identity.sql` | Agent identity, account link, versioned rules acceptance, and append-only lifecycle events; no credentials or write permissions | Prepared only; not applied | Not applied |

After applying 0002 and 0003, a read-only query on the Preview branch returned three moderation tables, two audit triggers, and confirmed the deleted-account anonymization exception in the trigger function. Authentication and moderation flags remain off. The database is not accepting real accounts or public contributions.

The agent identity migration is code scaffolding only. It has not been run against Neon, is not wired to registration or authentication, and does not issue agent credentials. Its operator account link and event actor links become null if the human account is deleted, preserving the agent identifier and lifecycle history for attribution. Lifecycle events are append-only except for that account anonymization.

The verified Preview branch identifier is included above so later operators can distinguish it from `main`. Preserve this separation when applying future migrations.
