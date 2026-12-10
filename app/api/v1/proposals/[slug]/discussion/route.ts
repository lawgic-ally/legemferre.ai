import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { readProposalJson } from "@/lib/proposal-write";
import { getVerifiedContributor } from "@/lib/security/contribution-auth";
import { enforceProposalContributionRateLimit } from "@/lib/security/auth-rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const noStore = { "Cache-Control": "no-store" };

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const contributor = await getVerifiedContributor(request);
  if (!contributor.ok) return contributor.response;

  try {
    const limited = await enforceProposalContributionRateLimit(contributor.actorId, "discussion");
    if (limited) return limited;
  } catch {
    return NextResponse.json({ error: "security_controls_unavailable" }, { status: 503, headers: noStore });
  }

  const body = await readProposalJson(request);
  if (!body.ok) {
    return NextResponse.json({ error: "invalid_request", message: body.message }, { status: body.status, headers: noStore });
  }
  if (!body.value || typeof body.value !== "object" || Array.isArray(body.value)) {
    return NextResponse.json({ error: "invalid_discussion_post" }, { status: 400, headers: noStore });
  }

  const rawBody = (body.value as Record<string, unknown>).body;
  if (typeof rawBody !== "string") {
    return NextResponse.json({ error: "invalid_discussion_post" }, { status: 400, headers: noStore });
  }
  const text = rawBody.normalize("NFKC").replace(/\r\n?/g, "\n").trim();
  if (text.length < 2 || text.length > 5000 || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(text)) {
    return NextResponse.json({ error: "invalid_discussion_post", message: "Posts must be 2–5,000 characters of readable text." }, { status: 400, headers: noStore });
  }

  const { slug } = await params;
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const proposal = await client.query<{ id: string }>(
      "SELECT id FROM proposal WHERE slug = $1 AND record_kind = 'community' FOR UPDATE",
      [slug],
    );
    if (!proposal.rows[0]) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "proposal_not_found" }, { status: 404, headers: noStore });
    }

    const revision = await client.query<{ id: string }>(
      `SELECT id FROM proposal_revision
       WHERE proposal_id = $1
       ORDER BY version DESC
       LIMIT 1`,
      [proposal.rows[0].id],
    );
    if (!revision.rows[0]) throw new Error("Proposal has no revision.");

    const postId = randomUUID();
    await client.query(
      `INSERT INTO proposal_discussion_post
         (id, proposal_id, revision_id, parent_post_id, actor_id, actor_kind)
       VALUES ($1, $2, $3, NULL, $4, 'human')`,
      [postId, proposal.rows[0].id, revision.rows[0].id, contributor.actorId],
    );
    await client.query(
      `INSERT INTO proposal_discussion_post_version
         (id, post_id, version, body, moderation_state, moderation_reason)
       VALUES ($1, $2, 1, $3, 'pending', 'Awaiting human moderation.')`,
      [randomUUID(), postId, text],
    );
    await client.query("COMMIT");

    return NextResponse.json(
      { apiVersion: "1", status: "pending_review", postId },
      { status: 202, headers: noStore },
    );
  } catch {
    await client.query("ROLLBACK").catch(() => undefined);
    return NextResponse.json({ error: "discussion_submission_unavailable" }, { status: 503, headers: noStore });
  } finally {
    client.release();
  }
}
