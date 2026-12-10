# Authentication implementation notes

Updated: 10 December 2026  
Branch: `codex/private-preview`

## Current code

- Better Auth is the selected human-account framework; Drizzle and PostgreSQL are the persistence layer.
- Neon Postgres is selected for the managed database, with a separate preview branch named `legemferre-preview` for Vercel Preview. Production remains on `main`.
- Email and password are the human sign-in method. The account name is the public nickname; email remains private.
- Email verification is required before sign-in. Verification links expire after 24 hours; password reset links expire after one hour. Reset revokes existing sessions.
- Passwords are configured for 12–128 characters. Sessions expire after 30 days and refresh their expiry on use.
- Resend is configured for transactional Preview email with a sending-only API key. The app uses SMTP through Nodemailer; `SMTP_URL` and `AUTH_EMAIL_FROM` are Preview-only Vercel secrets for `codex/private-preview`. No sender domain is owned or verified; the configured test sender is not ready for general users. No email has been sent.
- The API route returns 503 unless `AUTH_ENABLED=true`. The client flag `NEXT_PUBLIC_AUTH_ENABLED=true` only changes preview copy; it does not enable the server.
- `GET /api/account/export` requires a verified Better Auth session, returns an on-demand JSON export with `Cache-Control: no-store`, and omits authentication secrets and rate-limit digests.
- Better Auth account deletion is enabled with a confirmation email. Its `beforeDelete` transaction replaces the account ID in public proposal, revision, evidence, discussion, objection, review, and stage-event actor fields with `deleted-account`; the confirmation email explains that public contribution content remains. The settings UI is available at `/settings/privacy` and the confirmation page at `/account/deleted`. These flows have not been exercised with a test account and remain inaccessible while auth is disabled.
- `POST /api/v1/proposals` and owner-only `PATCH /api/v1/proposals/[slug]` implement a gated write API. Both fail closed unless `AUTH_ENABLED=true`, require a verified session and same-origin JSON request, cap payloads at 24 KiB, validate structured fields, and apply pseudonymous per-account limits (5 new proposals and 20 revisions per hour). Revisions append a parent-linked snapshot with a canonical SHA-256 hash; text becomes frozen at ballot preparation. The proposal builder is wired to these endpoints, and community proposal pages show an owner-only revision editor. With `NEXT_PUBLIC_AUTH_ENABLED=false` in Preview, drafts still remain local and revision controls stay hidden. The write flow has not been exercised with an account.
- `POST /api/v1/proposals/[slug]/discussion` stores comments as pending for human review; the public reader only displays visible comments. `POST /api/v1/proposals/[slug]/evidence` links an HTTPS source to the latest revision and presents it as a contributor submission, not verified evidence. Both require a verified account and are rate-limited per account (20 discussion posts and 10 evidence items per hour). A private moderation queue is implemented at `/moderation` and `GET/POST /api/v1/moderation`. Access requires both `AUTH_ENABLED=true` and `MODERATION_ENABLED=true`, a verified Better Auth session, and a server-only `MODERATOR_USER_IDS` allowlist. Discussion reports require verified accounts, are private, deduplicated per reporter/post, and limited to 10 per account per hour. Moderator post decisions require a reason and append a new post version plus an immutable event; reports use append-only status events. The moderation migration is checked in but has not been applied to Neon. Keep both switches off until the migration is applied and an authorized moderator is configured.
- No database or email credentials are committed. The preview currently accepts no real account data.

## Privacy and abuse controls

- IP address and user-agent values are not written into account or session records.
- Before a POST reaches Better Auth, the route requires an IP/network identifier supplied by Vercel for Vercel deployments. It reduces IPv4 to /24 and IPv6 to /64 in memory; raw addresses are not written to the database.
- The shared Neon limiter stores only an HMAC-SHA-256 bucket digest, counter, window start, and expiry. Email-based buckets are keyed from a normalized email but never store that email. The digest is keyed from `BETTER_AUTH_SECRET`; rotating that secret resets active buckets.
- The buckets are pseudonymous security data, not anonymous data. Network buckets expire after 15 minutes; email buckets after one hour. Expired rows are removed during auth requests.
- Current starting limits: 30 POSTs per network prefix per 15 minutes; per email, 10 sign-in attempts per 15 minutes, 4 sign-ups per hour, and 3 password-reset or verification-email requests per hour.
- Limits apply before the Better Auth handler. If trusted network data, the database, or the limiter table is unavailable, the route fails closed with a generic 503. Rejected traffic receives a generic 429 and `Retry-After`.
- The table and expiry index from `drizzle/0001_auth_rate_limit.sql` are applied to the dedicated Neon `legemferre-preview` branch. Do not apply them to production.
- Provider review on 10 December 2026: all visible Vercel variables are Preview-scoped. The app-owned `DATABASE_URL` is restricted to `codex/private-preview`; Vercel documents that branch-specific Preview variables override general Preview variables with the same name, so this deployment resolves to the dedicated Neon `legemferre-preview` branch mapping. No secret values were revealed. Neon `legemferre-preview` is unprotected, set to never expire, and currently shows approximately six hours of point-in-time restore history; no child-branch snapshots or schedule are available. Neon project region is AWS Europe Central 1 (Frankfurt). Public internet access allows any IP with valid credentials; IP allowlisting and VPC access are unavailable on Free. Vercel Functions are configured for Europe `fra1` (Frankfurt), matching the Neon region. Vercel Hobby runtime logs retain 1 hour of logs; Neon Free monitoring metrics retain 1 day. This is below the former 7-day target. Application-level HMAC buckets do not control provider logs or backup retention.

## Still required before accepting real accounts

1. Obtain and configure an isolated sender subdomain using the Ireland sending region, if available. Restrict the Resend sending key to that verified domain and replace the test sender before user-facing mail. Resend says its stored customer data remains in the United States; Ireland sending does not provide EU data residency. Disable open/click tracking and avoid contacts, broadcasts, and inbox features for auth email.
2. Accept and retain the executed Resend DPA, review subprocessors, document the international-transfer assessment, and set `SMTP_URL` and `AUTH_EMAIL_FROM` as protected Preview environment variables.
3. A protected cleanup handler now removes unverified accounts after 7 days, expired verification tokens, expired sessions, and expired rate-limit buckets. Configure its Preview-only `CRON_SECRET` and verify one authorized run before real account access; account deletion/export workflows and provider-log/backup retention remain outstanding.
4. Identify the data controller and publish a privacy notice covering purpose, lawful basis, retention, rights, contact/complaint route, and US transfer information.
5. The `codex/private-preview` database mapping and Frankfurt runtime/database region match are verified. Continue reviewing Vercel and Neon logging, access, backup, branch-expiry, and billing controls. Decide whether the Free-plan six-hour restore window is acceptable before real accounts.
6. Verify account creation, email confirmation, sign-in, sign-out, reset, session revocation, and failure recovery before enabling participation.
7. Keep `AUTH_ENABLED=false` and `NEXT_PUBLIC_AUTH_ENABLED=false` until these gates are completed and reviewed.

The application intentionally remains read-only in preview until these gates are complete. Resend's provider retention is documented in `PRIVACY_RETENTION_POLICY.md`; vendor compliance does not itself make the platform GDPR-compliant.
