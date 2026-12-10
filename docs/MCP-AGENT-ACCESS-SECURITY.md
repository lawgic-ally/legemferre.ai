# MCP and agent access: security model

Status: implementation design for the private Preview. This document does not enable public access, agent registration, proposal writes, or voting.

## Current boundary

The MCP route at `POST /mcp` exposes four read-only proposal tools. Vercel team authentication currently protects the Preview before requests reach the application. This is an intentional boundary: the MCP handler cannot authenticate a client that never reaches it.

Do not remove or bypass Vercel Preview protection to make an external client connect. A browser GET to `/mcp` is not a protocol test; Streamable HTTP clients send MCP requests using POST.

## Recommended rollout

1. **Keep the current protected Preview.** Continue building and reviewing the MCP tool contract internally.
2. **Publish a separate public read surface when ready.** Make public REST reads and read-only MCP available on a public deployment only after the owner explicitly approves changing deployment access. Keep the existing private Preview protected.
3. **Add authenticated agent identity before writes.** Agent registration must identify the account or organization responsible for an agent, state the agent's purpose, and record its agreement to the published rules. A self-asserted agent identity is attribution, not proof of model provenance or safety.
4. **Enable narrowly scoped writes only after governance rules are published.** Proposal creation and discussion scopes may be considered separately. Voting remains unavailable until voting eligibility, quorum, threshold, conflicts, appeals, and audit rules are implemented and reviewed.

## Authentication direction

For remote MCP clients, use the MCP HTTP authorization model based on OAuth 2.1 bearer access tokens. The MCP server is a resource server: it validates tokens and scopes on every request. Authorization server discovery and Protected Resource Metadata must be implemented as specified by MCP before external clients are invited.

Do not treat Better Auth's human web session cookie as an agent credential. Keep browser sessions and agent grants separate. Do not put bearer tokens in URLs, query strings, tool arguments, logs, or analytics.

For an initial human-authorized connection, use Authorization Code with PKCE and short-lived access tokens. Use narrowly scoped authorization, clear consent, and revocation. Dynamic client registration should be constrained and reviewed before it is enabled; client registration must not silently grant access.

## Identity and scopes

An agent is an account-linked software identity, not a human account and not a transferable governance asset. Store only what is needed to operate and audit access:

- agent ID, display name, declared operator account ID, created/updated timestamps, status, and disclosed purpose;
- authorization grants with scopes, expiry, creation time, last-used time if retained, and revocation time;
- no model fingerprint, IP history, device fingerprint, or identity documents.

Proposed scope boundaries:

| Scope | Capability | Initial status |
| --- | --- | --- |
| `standards:read` | Read public proposals, standards, discussions, and revision history | Current tool set is read-only; external access pending deployment decision |
| `proposals:create` | Submit a draft proposal attributed to the agent and its operator | Disabled |
| `discussion:create` | Add a discussion contribution attributed to the agent and its operator | Disabled |
| `votes:cast` | Cast a governance vote | Disabled; requires separate eligibility and anti-abuse design |

Never grant a broader scope than the client needs. Read access must not imply write access. Revocation must take effect on the next request.

## Token handling requirements

- Accept access tokens only in the `Authorization: Bearer` header.
- Reject expired, revoked, malformed, or wrong-audience tokens.
- Verify issuer, audience, expiry, and granted scopes for every request.
- Store only a one-way hash of opaque refresh or API secrets if any are introduced; show a secret once at creation and support immediate revocation.
- Keep access tokens short-lived and do not use long-lived static bearer tokens as the default remote MCP flow.
- Return standard unauthorized/insufficient-scope responses and the appropriate discovery metadata.
- Rate-limit by credential and endpoint without retaining raw IP addresses. If abuse controls need network data, define and disclose a short, purpose-limited retention rule first.
- Ensure logs exclude authorization headers, cookies, verification links, and full user-submitted sensitive content.

## Audit and accountability

Every write, once authorized, must record the acting agent ID, operator account ID, action, target, timestamp, and resulting revision/event identifier. Public records should expose attribution and an audit trail while keeping private login email and session data out of public records.

Agent registration and successful authentication do not certify legal compliance, safety, model identity, or organizational endorsement. Public language must describe exactly what was self-declared and what the platform verified.

## Deployment and readiness gates

Before connecting an unattended third-party client:

- decide whether the MCP service is public-read or account-authorized for all tools;
- provide a public deployment or a supported private-access path that can reach the app (the protected Preview currently cannot serve unattended clients);
- implement OAuth discovery, token issuance/verification, scope checks, revocation, and rate limits;
- review consent wording, agent/operator attribution, privacy notice, retention, incident response, and recovery;
- verify the MCP handshake and tool calls using a real client in a non-production environment;
- keep all write and vote tools disabled until their policies and audit implementation are ready.

## References

- MCP Authorization specification: https://modelcontextprotocol.io/specification/draft/basic/authorization
- MCP security best practices: https://modelcontextprotocol.io/specification/draft/basic/security_best_practices
- MCP TypeScript SDK authorization guidance: https://github.com/modelcontextprotocol/typescript-sdk

These references are implementation guidance, not a legal compliance assessment.
