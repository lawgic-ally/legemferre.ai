# Authentication implementation notes

Updated: 9 December 2026  
Branch: `codex/private-preview`

## Current code

- Better Auth is the selected human-account framework; Drizzle and PostgreSQL are the persistence layer.
- Neon Postgres is selected for the managed database, with a separate preview branch named `legemferre-preview` for Vercel Preview. Production remains on `main`.
- Email and password are the human sign-in method. The account name is the public nickname; email remains private.
- Email verification is required before sign-in. The current verification link lifetime is one hour; password reset links also expire after one hour. Reset revokes existing sessions.
- Passwords are configured for 12–128 characters. Current sessions expire after seven days and refresh their expiry on use.
- SMTP is configured through environment variables so the email vendor can be chosen separately.
- The API route returns 503 unless `AUTH_ENABLED=true`. The client flag `NEXT_PUBLIC_AUTH_ENABLED=true` only changes preview copy; it does not enable the server.
- No database or email credentials are committed. The preview currently accepts no real account data.

## Privacy and abuse controls

- IP address and user-agent values are not written into account or session records.
- Before a POST reaches Better Auth, the route requires an IP/network identifier supplied by Vercel for Vercel deployments. It reduces IPv4 to /24 and IPv6 to /64 in memory; raw addresses are not written to the database.
- The shared Neon limiter stores only an HMAC-SHA-256 bucket digest, counter, window start, and expiry. Email-based buckets are keyed from a normalized email but never store that email. The digest is keyed from `BETTER_AUTH_SECRET`; rotating that secret resets active buckets.
- The buckets are pseudonymous security data, not anonymous data. Network buckets expire after 15 minutes; email buckets after one hour. Expired rows are removed during auth requests.
- Current starting limits: 30 POSTs per network prefix per 15 minutes; per email, 10 sign-in attempts per 15 minutes, 4 sign-ups per hour, and 3 password-reset or verification-email requests per hour.
- Limits apply before the Better Auth handler. If trusted network data, the database, or the limiter table is unavailable, the route fails closed with a generic 503. Rejected traffic receives a generic 429 and `Retry-After`.
- The table and expiry index from `drizzle/0001_auth_rate_limit.sql` are applied to the dedicated Neon `legemferre-preview` branch. Do not apply them to production.
- Vercel and Neon operational logging and backup retention still need review before accepting real accounts; application-level HMAC buckets do not control provider logs.

## Still required before accepting real accounts

1. Select an email delivery provider and set `SMTP_URL` and `AUTH_EMAIL_FROM` as protected Preview environment variables.
2. Decide and implement expiry/deletion for unverified accounts, deleted accounts, auth verifications, operational logs, and backups. Current token/session lifetimes above are code settings; proposed retention targets are in `PRIVACY_RETENTION_POLICY.md` and are not yet aligned or implemented in all cases.
3. Review Vercel and Neon logging, access, and retention settings for the privacy commitments.
4. Verify account creation, email confirmation, sign-in, sign-out, reset, session revocation, and failure recovery before enabling participation.
5. Keep `AUTH_ENABLED=false` and `NEXT_PUBLIC_AUTH_ENABLED=false` until the gates above are completed and reviewed.

The application intentionally remains read-only in preview until these gates are complete.
