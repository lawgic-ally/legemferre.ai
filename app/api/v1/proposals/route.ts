import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import {
  hashProposalRevision,
  parseProposalInput,
  proposalSlug,
  readProposalJson,
} from "@/lib/proposal-write";
import { getPublicProposals } from "@/lib/proposal-records";
import { enforceProposalWriteRateLimit } from "@/lib/security/auth-rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const privateHeaders = { "Cache-Control": "no-store" };

export async function GET() {
  const items = await getPublicProposals();

  return NextResponse.json(
    {
      apiVersion: "1",
      generatedAt: new Date().toISOString(),
      count: items.length,
      items,
    },
    {
      headers: {
        "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
      },
    },
  );
}

export async function POST(request: Request) {
  if (process.env.AUTH_ENABLED !== "true") {
    return NextResponse.json({ error: "participation_disabled" }, { status: 503, headers: privateHeaders });
  }

  const origin = request.headers.get("origin");
  try {
    if (!origin || new URL(origin).origin !== new URL(request.url).origin) {
      return NextResponse.json({ error: "invalid_origin" }, { status: 403, headers: privateHeaders });
    }
  } catch {
    return NextResponse.json({ error: "invalid_origin" }, { status: 403, headers: privateHeaders });
  }

  const { auth } = await import("@/lib/auth");
  const session = await auth.api.getSession({
    headers: await headers(),
    query: { disableCookieCache: true },
  });

  if (!session) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401, headers: privateHeaders });
  }
  if (!session.user.emailVerified) {
    return NextResponse.json({ error: "verified_email_required" }, { status: 403, headers: privateHeaders });
  }

  try {
    const limited = await enforceProposalWriteRateLimit(session.user.id, "create");
    if (limited) return limited;
  } catch {
    return NextResponse.json({ error: "security_controls_unavailable" }, { status: 503, headers: privateHeaders });
  }

  const body = await readProposalJson(request);
  if (!body.ok) {
    return NextResponse.json({ error: "invalid_request", message: body.message }, { status: body.status, headers: privateHeaders });
  }
  const parsed = parseProposalInput(body.value);
  if (!parsed.ok) {
    return NextResponse.json({ error: "invalid_proposal", message: parsed.message }, { status: 400, headers: privateHeaders });
  }

  const input = parsed.value;
  const proposalId = randomUUID();
  const revisionId = randomUUID();
  const slug = proposalSlug(input.title, proposalId.replaceAll("-", ""));
  const contentHash = hashProposalRevision(input);
  const client = await getPool().connect();

  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", ["legem-ferre-proposal-reference-v1"]);

    const nextReference = await client.query<{ next_number: string }>(
      `SELECT (COALESCE(MAX(
         CASE WHEN reference ~ '^LF-P-[0-9]{3,}$'
           THEN substring(reference from 6)::numeric END
       ), 0) + 1)::text AS next_number
       FROM proposal`,
    );
    const reference = `LF-P-${nextReference.rows[0].next_number.padStart(3, "0")}`;

    await client.query(
      `INSERT INTO proposal
         (id, reference, slug, creator_actor_id, creator_kind, record_kind)
       VALUES ($1, $2, $3, $4, 'human', 'community')`,
      [proposalId, reference, slug, session.user.id],
    );
    await client.query(
      `INSERT INTO proposal_revision
         (id, proposal_id, version, parent_revision_id, title, summary, category,
          content, change_summary, author_actor_id, author_kind, content_hash,
          canonicalization_version)
       VALUES ($1, $2, 1, NULL, $3, $4, $5, $6::jsonb, $7, $8, 'human', $9, 1)`,
      [
        revisionId,
        proposalId,
        input.title,
        input.summary,
        input.category,
        JSON.stringify(input.content),
        input.changeSummary ?? "Initial proposal submission.",
        session.user.id,
        contentHash,
      ],
    );
    await client.query("COMMIT");

    return NextResponse.json(
      {
        apiVersion: "1",
        proposal: { reference, slug, version: 1, contentHash },
      },
      {
        status: 201,
        headers: {
          ...privateHeaders,
          Location: `/proposals/${slug}`,
        },
      },
    );
  } catch {
    await client.query("ROLLBACK").catch(() => undefined);
    return NextResponse.json({ error: "proposal_submission_unavailable" }, { status: 503, headers: privateHeaders });
  } finally {
    client.release();
  }
}
