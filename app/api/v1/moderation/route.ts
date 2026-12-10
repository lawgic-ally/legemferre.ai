import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { readProposalJson } from "@/lib/proposal-write";
import { getModerator, moderationNoStore } from "@/lib/security/moderator-auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const moderator = await getModerator(request);
  if (!moderator.ok) return moderator.response;

  try {
    const pool = getPool();
    const [pending, reports] = await Promise.all([
      pool.query(
        `SELECT p.slug, p.reference, post.id AS "postId", post.created_at AS "createdAt",
                v.id AS "versionId", v.body
         FROM proposal_discussion_post post
         JOIN proposal p ON p.id = post.proposal_id
         JOIN LATERAL (
           SELECT id, body, moderation_state FROM proposal_discussion_post_version
           WHERE post_id = post.id ORDER BY version DESC LIMIT 1
         ) v ON v.moderation_state = 'pending'
         WHERE p.record_kind = 'community'
         ORDER BY post.created_at ASC LIMIT 100`,
      ),
      pool.query(
        `SELECT r.id, p.slug, p.reference, r.post_id AS "postId", r.category, r.details,
                r.created_at AS "createdAt", latest.state AS "state", latest.reason AS "reviewReason",
                post_version.body AS "reportedPostBody",
                post_version.moderation_state AS "postModerationState"
         FROM proposal_discussion_report r
         JOIN proposal_discussion_post post ON post.id = r.post_id
         JOIN proposal p ON p.id = post.proposal_id
         JOIN LATERAL (
           SELECT body, moderation_state FROM proposal_discussion_post_version
           WHERE post_id = post.id ORDER BY version DESC LIMIT 1
         ) post_version ON true
         LEFT JOIN LATERAL (
           SELECT state, reason FROM proposal_discussion_report_review_event
           WHERE report_id = r.id ORDER BY occurred_at DESC, id DESC LIMIT 1
         ) latest ON true
         ORDER BY r.created_at ASC LIMIT 200`,
      ),
    ]);
    return NextResponse.json({ pending: pending.rows, reports: reports.rows }, { headers: moderationNoStore });
  } catch {
    return NextResponse.json({ error: "moderation_unavailable" }, { status: 503, headers: moderationNoStore });
  }
}

export async function POST(request: Request) {
  const moderator = await getModerator(request, true);
  if (!moderator.ok) return moderator.response;

  const body = await readProposalJson(request);
  if (!body.ok) return NextResponse.json({ error: "invalid_request" }, { status: body.status, headers: moderationNoStore });
  if (!body.value || typeof body.value !== "object" || Array.isArray(body.value)) {
    return NextResponse.json({ error: "invalid_moderation_action" }, { status: 400, headers: moderationNoStore });
  }

  const input = body.value as Record<string, unknown>;
  const kind = input.kind;
  const id = typeof input.id === "string" ? input.id : "";
  const reason = typeof input.reason === "string" ? input.reason.normalize("NFKC").trim() : "";
  if (id.length < 1 || id.length > 100 || reason.length < 3 || reason.length > 1000) {
    return NextResponse.json({ error: "reason_required" }, { status: 400, headers: moderationNoStore });
  }

  const client = await getPool().connect();
  try {
    await client.query("BEGIN");

    if (kind === "post" && (input.action === "publish" || input.action === "hide")) {
      const post = await client.query<{ id: string; current_version: number; body: string; state: string; slug: string }>(
        `SELECT post.id, latest.version AS current_version, latest.body, latest.moderation_state AS state, p.slug
         FROM proposal_discussion_post post
         JOIN proposal p ON p.id = post.proposal_id
         JOIN LATERAL (
           SELECT version, body, moderation_state FROM proposal_discussion_post_version
           WHERE post_id = post.id ORDER BY version DESC LIMIT 1
         ) latest ON true
         WHERE post.id = $1 AND p.record_kind = 'community' FOR UPDATE OF post`,
        [id],
      );
      const current = post.rows[0];
      if (!current) {
        await client.query("ROLLBACK");
        return NextResponse.json({ error: "post_not_found" }, { status: 404, headers: moderationNoStore });
      }
      const action = input.action;
      const nextState = action === "publish" ? "visible" : "hidden";
      if (current.state === nextState) {
        await client.query("ROLLBACK");
        return NextResponse.json({ error: "already_in_state" }, { status: 409, headers: moderationNoStore });
      }
      const versionId = randomUUID();
      await client.query(
        `INSERT INTO proposal_discussion_post_version
           (id, post_id, version, body, moderation_state, moderation_reason)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [versionId, current.id, current.current_version + 1, current.body, nextState, reason],
      );
      await client.query(
        `INSERT INTO proposal_discussion_moderation_event
           (id, post_id, post_version_id, moderator_actor_id, action, reason)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [randomUUID(), current.id, versionId, moderator.actorId, action, reason],
      );
    } else if (kind === "report" && ["under-review", "dismissed", "action-taken"].includes(String(input.state))) {
      const report = await client.query("SELECT id FROM proposal_discussion_report WHERE id = $1 FOR UPDATE", [id]);
      if (!report.rowCount) {
        await client.query("ROLLBACK");
        return NextResponse.json({ error: "report_not_found" }, { status: 404, headers: moderationNoStore });
      }
      await client.query(
        `INSERT INTO proposal_discussion_report_review_event
           (id, report_id, moderator_actor_id, state, reason)
         VALUES ($1, $2, $3, $4, $5)`,
        [randomUUID(), id, moderator.actorId, input.state, reason],
      );
    } else {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "invalid_moderation_action" }, { status: 400, headers: moderationNoStore });
    }

    await client.query("COMMIT");
    return NextResponse.json({ apiVersion: "1", status: "recorded" }, { headers: moderationNoStore });
  } catch {
    await client.query("ROLLBACK").catch(() => undefined);
    return NextResponse.json({ error: "moderation_action_unavailable" }, { status: 503, headers: moderationNoStore });
  } finally {
    client.release();
  }
}
