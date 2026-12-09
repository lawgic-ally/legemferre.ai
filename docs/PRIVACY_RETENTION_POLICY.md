# Privacy and retention policy for account preview

Updated: 9 December 2026  
Status: proposed operational defaults for private Preview; review before accepting real accounts.

This policy documents intended application behavior. Vercel, Neon, and an email provider may retain separate operational data under their own settings and terms; provider settings must be checked before account access is enabled.

## Data minimization

- Public browsing does not require an account.
- Human accounts require only a private email address, a public nickname, and a password. Do not request legal name, phone number, government ID, precise location, or professional credentials for initial access.
- Optional profile fields and linked social accounts remain optional and should be introduced only with a clear purpose and deletion control.
- Store no raw IP address or user-agent in account/session records. The abuse limiter stores keyed network/email digests with counters and expiries as documented in `AUTH_IMPLEMENTATION.md`; treat these digests as pseudonymous personal data.
- Never place authentication secrets, email addresses, or connection strings in source control, analytics, application logs, or public error messages.

## Proposed application retention defaults

| Data | Proposed retention / behavior |
| --- | --- |
| Unverified account | Delete 7 days after creation; allow the user to request a fresh verification link. |
| Verification token | Single use; expire after 24 hours; delete immediately after use or expiry cleanup. |
| Password reset token | Single use; expire after 1 hour; delete immediately after use or expiry cleanup. |
| Active session | 30-day maximum lifetime; revoke on password reset, account deletion, and explicit sign-out. |
| Rate-limit buckets | 15 minutes for network buckets; 1 hour for email buckets; purge expired rows during requests and via scheduled cleanup if volume warrants it. |
| Deleted account | Disable access immediately; remove account, sessions, linked identities, and optional profile data within 30 days, except records required to preserve attribution or platform integrity. |
| Auth/security application logs | Do not log request bodies, passwords, tokens, raw IP addresses, or email addresses. Retain minimized operational/security events for at most 30 days, then delete or aggregate. |
| Database backups | Set provider retention to the shortest supported period compatible with recovery, target no more than 7 days for Preview; document any provider minimum and eventual deletion lag. |
| Email provider activity/content | Configure the shortest available retention; target 7 days or less. Disable opens/click tracking and marketing contacts/lists for transactional auth email. |

## Public deliberation record and account deletion

Proposal authorship, comments, and votes may form a public accountability record and should not be silently erased when an account is deleted. Before enabling those actions, publish a specific rule that distinguishes account/profile deletion from immutable public contributions. Default to removing personal profile fields and replacing the account display name with a neutral deleted-account label when requested, while retaining the contribution and its audit trail. Provide a contact path for exceptional legal or safety requests. Do not promise anonymity for contributions that are intentionally public.

## Provider review gates

Before accepting real accounts:

1. Confirm Vercel and Neon project access is limited to maintainers who need it, and review audit/access logs.
2. Inspect request, function, database, backup, and branch retention controls; record actual values and any non-configurable provider retention.
3. Confirm Preview secrets are scoped only to the `codex/private-preview` branch/environment and Production is not using the Preview database URL.
4. Review the chosen email provider’s data processing terms, region, subprocessors, retention controls, API-key scope, and bounce/suppression behavior.
5. Set a budget or usage alert where available and ensure overages cannot silently create unexpected spend.
6. Update this document with verified provider settings before turning on `AUTH_ENABLED`.

## Decision status

The retention periods above are proposed starting defaults, not verified provider configuration. Authentication remains disabled until provider settings and the account lifecycle are implemented and reviewed. Revisit these defaults after a privacy/legal review and before public launch.
