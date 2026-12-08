# Authentication implementation notes

Updated: 8 December 2026  
Branch: `codex/private-preview`

## Current code

- Better Auth is the selected human-account framework; Drizzle and PostgreSQL are the persistence layer.
- Neon Postgres is selected for the managed database, with a separate preview database from production.
- Email and password are the human sign-in method. The account name is the public nickname; email remains private.
- Email verification is required before sign-in. Password reset uses the same private email address.
- Passwords are configured for 12–128 characters; reset links expire after one hour and revoke existing sessions.
- SMTP is configured through environment variables so the email vendor can be chosen separately.
- The API route returns 503 unless `AUTH_ENABLED=true`. The client flag `NEXT_PUBLIC_AUTH_ENABLED=true` only changes preview copy; it does not enable the server.
- No database or email credentials are committed. No real account data is accepted by the current preview.

## Privacy and abuse gate

Better Auth's IP tracking is disabled in this initial configuration, and the session schema omits IP address and user-agent fields. This also disables Better Auth's built-in IP-based rate limiter. Therefore, do not set `AUTH_ENABLED=true` until a separate rate-limit and abuse-control design is added and reviewed. No automatic account bans or vote exclusions based on network data are planned.

## Still required before accepting real accounts

1. Provision the Neon preview database through the Vercel integration and keep its credentials in the Preview environment only.
2. Select an email delivery provider and set `SMTP_URL` and `AUTH_EMAIL_FROM` as protected environment variables.
3. Add database migrations from the checked-in Drizzle schema and run them against preview.
4. Implement a shared, server-side abuse limiter without storing raw IP addresses; document the limited security data and its retention.
5. Define expiry/deletion for unverified accounts, deleted accounts, auth verifications, operational logs, and backups.
6. Verify account creation, email confirmation, sign-in, sign-out, reset, session revocation, and failure recovery before enabling participation.

The application intentionally remains read-only in preview until these gates are complete.
