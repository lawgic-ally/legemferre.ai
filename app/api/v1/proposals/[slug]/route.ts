import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import {
  hashProposalRevision,
  parseProposalInput,
  readProposalJson,
} from "@/lib/proposal-write";
import { getPublicProposal } from "@/lib/proposal-records";
import { enforceProposalWriteRateLimit } from "@/lib/security/auth-rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const privateHeaders = { "Cache-Control": "no-store" };

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const item = await getPublicProposal(slug);

  if (!item) {
    return NextResponse.json(
      {
        apiVersion: "1",
        error: {
          code: "PROPOSAL_NOT_FOUND",
          message: "No public proposal was found for this slug.",
        },
      },
      {
        status: 404,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  return NextResponse.json(
    {
      apiVersion: "1",
      generatedAt: new Date().toISOString(),
      item,
    },
    {
      headers: {
        "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
      },
    },
  );
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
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
    const limited = await enforceProposalWriteRateLimit(session.user.id, "revise");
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
  if (!parsed.value.changeSummary) {
    return NextResponse.json({ error: "change_summary_required" }, { status: 400, headers: privateHeaders });
  }

  const { slug } = await params;
  const client = await getPool().connect();

  try {
    await client.query("BEGIN");
    const owned = await client.query<{ id: string; reference: string }>(
      `SELECT id, reference FROM proposal
       WHERE slug = $1 AND creator_actor_id = $2 AND record_kind = 'community'
       FOR UPDATE`,
      [slug, session.user.id],
    );
    const record = owned.rows[0];
    if (!record) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "proposal_not_found" }, { status: 404, headers: privateHeaders });
    }

    const stage = await client.query<{ to_stage: string }>(
      `SELECT to_stage FROM proposal_stage_event
       WHERE proposal_id = $1
       ORDER BY occurred_at DESC
       LIMIT 1`,
      [record.id],
    );
    const frozenStages = new Set([
      "ballot-preparation",
      "voting",
      "adopted",
      "not-adopted",
      "released",
      "scheduled-review",
      "withdrawn",
    ]);
    if (stage.rows[0] && frozenStages.has(stage.rows[0].to_stage)) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "proposal_text_frozen" }, { status: 409, headers: privateHeaders });
    }

    const current = await client.query<{ id: string; version: number }>(
      `SELECT id, version FROM proposal_revision
       WHERE proposal_id = $1
       ORDER BY version DESC
       LIMIT 1
       FOR UPDATE`,
      [record.id],
    );
    const previous = current.rows[0];
    if (!previous) throw new Error("Proposal has no revision.");

    const input = parsed.value;
    const revisionId = randomUUID();
    const version = previous.version + 1;
    const contentHash = hashProposalRevision(input);
    await client.query(
      `INSERT INTO proposal_revision
         (id, proposal_id, version, parent_revision_id, title, summary, category,
          content, change_summary, author_actor_id, author_kind, content_hash,
          canonicalization_version)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10, 'human', $11, 1)`,
      [
        revisionId,
        record.id,
        version,
        previous.id,
        input.title,
        input.summary,
        input.category,
        JSON.stringify(input.content),
        input.changeSummary,
        session.user.id,
        contentHash,
      ],
    );
    await client.query("UPDATE proposal SET updated_at = now() WHERE id = $1", [record.id]);
    await client.query("COMMIT");

    return NextResponse.json(
      {
        apiVersion: "1",
        proposal: {
          reference: record.reference,
          slug,
          version,
          contentHash,
        },
      },
      { headers: privateHeaders },
    );
  } catch {
    await client.query("ROLLBACK").catch(() => undefined);
    return NextResponse.json({ error: "proposal_revision_unavailable" }, { status: 503, headers: privateHeaders });
  } finally {
    client.release();
  }
}
