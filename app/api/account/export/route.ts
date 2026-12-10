import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { getDb, getPool } from "@/lib/db";
import {
  account,
  proposal,
  proposalDiscussionPost,
  proposalDiscussionPostVersion,
  proposalEvidence,
  proposalObjection,
  proposalObjectionEvent,
  proposalRevision,
  proposalReview,
  proposalStageEvent,
  session as authSession,
  user,
} from "@/lib/db/schema";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const privateHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
};

export async function GET() {
  if (process.env.AUTH_ENABLED !== "true") {
    return NextResponse.json(
      { error: "account_access_disabled" },
      { status: 503, headers: privateHeaders },
    );
  }

  try {
    const { auth } = await import("@/lib/auth");
    const currentSession = await auth.api.getSession({
      headers: await headers(),
      query: { disableCookieCache: true },
    });

    if (!currentSession) {
      return NextResponse.json(
        { error: "authentication_required" },
        { status: 401, headers: privateHeaders },
      );
    }

    const userId = currentSession.user.id;
    const db = getDb();

    const [accountRows, linkedAccounts, sessions, authoredProposals, revisions, evidence, posts, objections, objectionEvents, reviews, stageEvents] =
      await Promise.all([
        db.select({
          id: user.id,
          nickname: user.name,
          email: user.email,
          emailVerified: user.emailVerified,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        }).from(user).where(eq(user.id, userId)).limit(1),
        db.select({
          provider: account.providerId,
          createdAt: account.createdAt,
          updatedAt: account.updatedAt,
        }).from(account).where(eq(account.userId, userId)),
        db.select({
          createdAt: authSession.createdAt,
          expiresAt: authSession.expiresAt,
        }).from(authSession).where(eq(authSession.userId, userId)),
        db.select({
          id: proposal.id,
          reference: proposal.reference,
          slug: proposal.slug,
          createdAt: proposal.createdAt,
          updatedAt: proposal.updatedAt,
        }).from(proposal).where(eq(proposal.creatorActorId, userId)),
        db.select({
          proposalId: proposalRevision.proposalId,
          version: proposalRevision.version,
          title: proposalRevision.title,
          summary: proposalRevision.summary,
          content: proposalRevision.content,
          changeSummary: proposalRevision.changeSummary,
          contentHash: proposalRevision.contentHash,
          submittedAt: proposalRevision.submittedAt,
        }).from(proposalRevision).where(eq(proposalRevision.authorActorId, userId)),
        db.select({
          proposalId: proposalEvidence.proposalId,
          revisionId: proposalEvidence.revisionId,
          title: proposalEvidence.title,
          sourceUrl: proposalEvidence.sourceUrl,
          publisher: proposalEvidence.publisher,
          evidenceType: proposalEvidence.evidenceType,
          claimSupported: proposalEvidence.claimSupported,
          limitations: proposalEvidence.limitations,
          addedAt: proposalEvidence.addedAt,
        }).from(proposalEvidence).where(eq(proposalEvidence.addedByActorId, userId)),
        db.select({
          id: proposalDiscussionPost.id,
          proposalId: proposalDiscussionPost.proposalId,
          revisionId: proposalDiscussionPost.revisionId,
          parentPostId: proposalDiscussionPost.parentPostId,
          createdAt: proposalDiscussionPost.createdAt,
        }).from(proposalDiscussionPost).where(eq(proposalDiscussionPost.actorId, userId)),
        db.select({
          proposalId: proposalObjection.proposalId,
          revisionId: proposalObjection.revisionId,
          discussionPostId: proposalObjection.discussionPostId,
          issueStatement: proposalObjection.issueStatement,
          category: proposalObjection.category,
          severityRationale: proposalObjection.severityRationale,
          createdAt: proposalObjection.createdAt,
        }).from(proposalObjection).where(eq(proposalObjection.authorActorId, userId)),
        db.select({
          objectionId: proposalObjectionEvent.objectionId,
          state: proposalObjectionEvent.state,
          rationale: proposalObjectionEvent.rationale,
          responsePostId: proposalObjectionEvent.responsePostId,
          occurredAt: proposalObjectionEvent.occurredAt,
        }).from(proposalObjectionEvent).where(eq(proposalObjectionEvent.actorId, userId)),
        db.select({
          proposalId: proposalReview.proposalId,
          revisionId: proposalReview.revisionId,
          recommendation: proposalReview.recommendation,
          analysis: proposalReview.analysis,
          limitations: proposalReview.limitations,
          submittedAt: proposalReview.submittedAt,
        }).from(proposalReview).where(eq(proposalReview.reviewerActorId, userId)),
        db.select({
          proposalId: proposalStageEvent.proposalId,
          fromStage: proposalStageEvent.fromStage,
          toStage: proposalStageEvent.toStage,
          reason: proposalStageEvent.reason,
          checklistSnapshot: proposalStageEvent.checklistSnapshot,
          policyVersion: proposalStageEvent.policyVersion,
          occurredAt: proposalStageEvent.occurredAt,
        }).from(proposalStageEvent).where(eq(proposalStageEvent.actorId, userId)),
      ]);

    const postIds = posts.map((post) => post.id);
    const ownReports = await getPool().query(
      `SELECT r.id, r.post_id AS "postId", r.category, r.details, r.created_at AS "createdAt",
              latest.state AS "latestState", latest.reason AS "latestReason"
       FROM proposal_discussion_report r
       LEFT JOIN LATERAL (
         SELECT state, reason FROM proposal_discussion_report_review_event
         WHERE report_id = r.id ORDER BY occurred_at DESC, id DESC LIMIT 1
       ) latest ON true
       WHERE r.reporter_actor_id = $1 ORDER BY r.created_at`,
      [userId],
    );
    const postVersions = postIds.length
      ? await db.select({
          postId: proposalDiscussionPostVersion.postId,
          version: proposalDiscussionPostVersion.version,
          body: proposalDiscussionPostVersion.body,
          moderationState: proposalDiscussionPostVersion.moderationState,
          createdAt: proposalDiscussionPostVersion.createdAt,
        }).from(proposalDiscussionPostVersion)
          .where(inArray(proposalDiscussionPostVersion.postId, postIds))
      : [];

    const [accountData] = accountRows;
    if (!accountData) {
      return NextResponse.json(
        { error: "account_not_found" },
        { status: 404, headers: privateHeaders },
      );
    }

    return NextResponse.json({
      format: "legem-ferre-account-export",
      formatVersion: 1,
      exportedAt: new Date().toISOString(),
      account: accountData,
      linkedIdentityProviders: linkedAccounts,
      sessions: {
        activeAndRetained: sessions,
        credentialsOmitted: true,
      },
      privateReports: ownReports.rows,
      publicContributions: {
        proposals: authoredProposals,
        revisions,
        evidence,
        discussionPosts: posts.map((post) => ({
          ...post,
          versions: postVersions.filter((version) => version.postId === post.id),
        })),
        objections,
        objectionEvents,
        reviews,
        stageEvents,
      },
      omittedSecuritySecrets: [
        "password verifiers",
        "session tokens",
        "verification and reset tokens",
        "provider access and refresh tokens",
        "rate-limit digests",
      ],
    }, {
      headers: {
        ...privateHeaders,
        "Content-Disposition": 'attachment; filename="legem-ferre-account-export.json"',
      },
    });
  } catch {
    return NextResponse.json(
      { error: "account_export_unavailable" },
      { status: 503, headers: privateHeaders },
    );
  }
}
