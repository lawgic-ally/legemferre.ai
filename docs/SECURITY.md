# Dependency security notes

Updated: 10 December 2026

## Current status

The dependency audit on the private preview branch reports **zero known vulnerabilities** with the checked-in lockfile. Re-run `npm audit` after dependency changes and before enabling accounts or writes.

## Preview deployment access

Vercel Authentication is enabled for project deployments with **Require Log In** active. Vercel states that visitors must be logged in and belong to the project team. There are no active shareable bypass links. Password protection is unavailable on the current Hobby plan and is not needed while team login protection remains enabled. Recheck exceptions and bypass links before sharing access or launching publicly. The project’s Production environment tracks `main`, and its assigned `project-i3zci.vercel.app` production domain currently reports **No Deployment**. On the current Hobby plan, Standard Protection does not protect production domains; a future deployment from `main` could therefore be public. Keep work on `codex/private-preview` and do not deploy `main` until a public launch is explicitly approved.

## Provider network and logging posture

The Neon project region is AWS Europe Central 1 (Frankfurt). The Preview database’s public endpoint allows clients from any IP with valid credentials. IP allowlists and VPC access are unavailable on the current Free plan. Keep database credentials server-side and account access disabled; review an allowlist-capable plan or network architecture before real accounts. Vercel Hobby runtime logs are retained for 1 hour; request details may include metadata such as user agent. Neon Free monitoring metrics are retained for 1 day. Vercel Functions execute in Europe fra1 (Frankfurt), matching the Neon Preview database region (AWS Europe Central 1). This keeps the app-to-database runtime path within Frankfurt; it does not establish EU-only processing for other provider services.

## Browser security headers

`next.config.ts` now applies `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, a restrictive `Permissions-Policy` disabling camera, microphone, and geolocation, and `X-DNS-Prefetch-Control: off` to all routes. Content Security Policy and HSTS remain out of scope until the production domain, scripts/assets, and deployment behavior are reviewed.

## Remediated: esbuild development server advisory

- Advisory: [GHSA-67mh-4wv8-2f99](https://github.com/advisories/GHSA-67mh-4wv8-2f99).
- Affected versions: esbuild `<=0.24.2`; patched from `0.25.0`.
- Root cause in this dependency tree: Drizzle Kit uses the deprecated `@esbuild-kit/esm-loader`, whose `@esbuild-kit/core-utils` dependency requests esbuild `~0.18.20`.
- Remedy: `package.json` overrides esbuild only under `@esbuild-kit/core-utils` to `^0.25.0`. The lockfile resolves that edge to `0.25.12`; other consumers retain their own compatible esbuild versions.
- Verification: the lockfile install reports zero vulnerabilities; the migration generator, TypeScript check, and production build must all pass before this override is kept.

Keep the override until Drizzle Kit removes the legacy loader or the dependency chain otherwise resolves to a patched esbuild. Reassess it when upgrading Drizzle Kit; do not remove it solely because the package is marked development tooling.

## Security review cadence

- Run `npm audit` when dependencies or lockfiles change.
- Review advisories for direct and transitive dependencies; distinguish development-only impact, but still patch reachable affected code where a compatible fix exists.
- Prefer the smallest tested remediation. Avoid broad forced upgrades that change unrelated dependency majors.
- Keep all builds and databases separate from the independent app at `localhost:4173`.


## Proposal write API

The proposal write endpoints remain unavailable while `AUTH_ENABLED=false`. When explicitly enabled, they require a verified Better Auth session, same-origin JSON, bounded request bodies, server-side field validation, and per-account rate limits. Proposal revisions are append-only and receive a canonical SHA-256 hash; edits are limited to the owner and are refused from ballot preparation onward. The write flow has not yet been exercised with a real session, so it remains gated until the disposable-account review.


## Discussion and evidence contribution routes

The proposal discussion and evidence routes share the verified-human, same-origin boundary, 24 KiB request cap, and HMAC-based per-account rate limits. Discussion text is stored as a new version with state `pending`; the public reader excludes it until a human moderator changes its state. Evidence links must use HTTPS and are stored against the latest proposal revision; the application does not fetch submitted URLs, and the record view labels sources as contributor-submitted and unverified. A private moderation queue is now available in code behind the separate auth, moderation, and moderator-allowlist gates below. Keep account access disabled until the moderation policy and privacy gates are reviewed.


## Discussion moderation

The moderation API and page are available only when both `AUTH_ENABLED=true` and `MODERATION_ENABLED=true`, and the verified account ID is explicitly listed in the server-only `MODERATOR_USER_IDS`. The client cannot grant itself access. Mutation requests enforce same-origin and require a reason. Reports are private and do not reveal reporter identity to the public. Moderation decisions are append-only; post disposition is represented by a new discussion version. Keep these environment controls unset while preview participation is closed. Migration files `0002_discussion_moderation.sql` and `0003_moderation_actor_anonymization.sql` were applied in order to the dedicated Preview database on 10 December 2026 and verified. Keep both switches off pending moderation policy review and moderator allowlisting.
