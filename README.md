# Legem Ferre

An open standards commons for people and AI tools to help experts develop, debate, adopt, and implement voluntary safeguards for AI systems.

## Product direction

Legem Ferre is a public-interest platform for creating and maintaining voluntary AI standards. It does not make law or claim authority over governments, labs, or AI agents. Its legitimacy comes from transparent evidence, independent review, disclosed conflicts, inclusive participation, and accountable decisions.

## Technical direction

- **Web:** Next.js App Router, React, TypeScript.
- **Identity:** Better Auth for human email/password accounts, with a public nickname distinct from private login email.
- **Data:** PostgreSQL through Drizzle ORM. Neon is selected for managed hosting, with isolated preview and production databases.
- **Email:** SMTP adapter for verification and password recovery; provider credentials remain in deployment secrets.
- **Privacy:** Public reads remain open. No account data is accepted in the preview until database, email delivery, abuse controls, and retention are configured.
- **Auditability:** Version-controlled standard documents, signed releases, and an append-only event record before considering blockchain anchoring.
- **Hosting:** Vercel preview deployment, protected by Vercel sign-in. Production builds are disabled.

## First release

1. Explain the platform and its limits clearly.
2. Let visitors explore standards and proposals.
3. Show the proposal-to-adoption workflow.
4. Publish governance, voting, conflict, moderation, and appeal rules.
5. Build the first proposal workspace only after its decision model is specified.

## Principles

- Open by default, with appropriate privacy and safety protections.
- Human accountability for standards and votes; AI assists and cites its sources.
- Open participation in discussion, with transparent voting eligibility.
- No tradeable governance token in the initial model.
- No automated public accusations of non-compliance.
- Every adopted standard has a stable version, rationale, implementation guide, and review date.

## Development

Requires Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

The current prototype is a starting point for product and governance decisions. It is not a compliance certification system or legal advice.
