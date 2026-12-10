import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { readProposalJson } from "@/lib/proposal-write";
import { getVerifiedContributor } from "@/lib/security/contribution-auth";
import { enforceProposalContributionRateLimit } from "@/lib/security/auth-rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const noStore = { "Cache-Control": "no-store" };
const categories = new Set(["abuse", "privacy", "off-topic", "other"]);

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string; postId: string }> },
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
  if (!body.ok) return NextResponse.json({ error: "invalid_request" }, { status: body.status, headers: noStore });
  if (!body.value || typeof body.value !== "object" || Array.isArray(body.value)) {
    return NextResponse.json({ error: "invalid_report" }, { status: 400, headers: noStore });
  }

  const input = body.value as Record<string, unknown>;
  const category = typeof input.category === "string" && categories.has(input.category) ? input.category : null;
  const details = input.details === undefined || input.details === "" ? null
    : typeof input.details === "string" ? input.details.normalize("NFKC").trim() : undefined;
  if (!category || details === undefined || (details && (details.length < 3 || details.length > 1000))) {
    return NextResponse.json({ error: "invalid_report" }, { status: 400, headers: noStore });
  }

  const { slug, postId } = await params;
  try {
    const pool = getPool();
    const result = await pool.query(
      `INSERT INTO proposal_discussion_report (id, post_id, reporter_actor_id, category, details)
       SELECT $1, post.id, $4, $5, $6
       FROM proposal_discussion_post post
       JOIN proposal p ON p.id = post.proposal_id
       JOIN LATERAL (
         SELECT moderation_state FROM proposal_discussion_post_version
         WHERE post_id = post.id ORDER BY version DESC LIMIT 1
       ) current_version ON current_version.moderation_state = 'visible'
       WHERE p.slug = $2 AND post.id = $3
       ON CONFLICT (post_id, reporter_actor_id) DO NOTHING
       RETURNING id`,
      [randomUUID(), slug, postId, contributor.actorId, category, details],
    );
    if (!result.rowCount) {
      const exists = await pool.query(
        `SELECT 1 FROM proposal_discussion_post post JOIN proposal p ON p.id = post.proposal_id
         WHERE p.slug = $1 AND post.id = $2`,
        [slug, postId],
      );
      if (!exists.rowCount) return NextResponse.json({ error: "post_not_found" }, { status: 404, headers: noStore });
      return NextResponse.json({ error: "report_already_submitted" }, { status: 409, headers: noStore });
    }

    return NextResponse.json({ apiVersion: "1", status: "report_received" }, { status: 202, headers: noStore });
  } catch {
    return NextResponse.json({ error: "report_submission_unavailable" }, { status: 503, headers: noStore });
  }
}
