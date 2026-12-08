# Public read API

Updated: 8 December 2026  
Status: first read-only API for the private preview. It serves the same illustrative fixture records as the website until a separate preview database is provisioned and reviewed.

## Endpoints

- `GET /api/v1/proposals` — public proposal catalogue.
- `GET /api/v1/proposals/{slug}` — one public proposal record, including its public evidence, discussion, objections, reviews, and history where available.

No authentication is required for public reads. The endpoints are read-only and do not accept proposal edits, votes, or account data.

## Response shape

The catalogue returns `apiVersion`, `generatedAt`, `count`, and `items`. A detail response returns `apiVersion`, `generatedAt`, and `item`. Not-found responses use HTTP 404 and a stable error code.

Each item identifies its `recordKind` as `illustrative` or `community`. An illustrative record is not evidence of real community activity, an adopted standard, legal advice, or a certification. Consumers must read the linked record and its lifecycle state before treating content as endorsed.

Timestamps in the envelope are ISO 8601 UTC. Existing display-oriented date fields inside proposal records remain formatted for the website; clients that require machine comparisons should use the version history data only after a future API schema introduces ISO timestamps there.

## Stability and limits

- The `/api/v1` path is the compatibility boundary. Breaking response changes require a new versioned path.
- Responses may be cached for up to 60 seconds with stale-while-revalidate up to 5 minutes.
- The API currently exposes only the public proposal read model. It does not expose private account fields, moderation reporter identities, voter identity, or ballot choices.
- The service is a voluntary standards commons, not a lawmaker, regulator, or certifier.
- These endpoints are an integration foundation, not a compliance monitoring or enforcement service.
