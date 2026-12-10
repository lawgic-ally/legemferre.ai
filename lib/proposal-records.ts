import { and, asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  proposal,
  proposalDiscussionPost,
  proposalDiscussionPostVersion,
  proposalEvidence,
  proposalObjection,
  proposalObjectionEvent,
  proposalRevision,
  proposalReview,
  proposalReviewDisclosure,
  proposalStageEvent,
  type ProposalRevisionContent,
} from "@/lib/db/proposal-schema";
import type { Proposal } from "@/lib/proposals";
import { proposals } from "@/lib/proposals";

const stageLabels: Record<string, string> = {
  draft: "Draft concept",
  triage: "Triage",
  discussion: "Discussion",
  "expert-review": "Expert review",
  "ballot-preparation": "Ballot preparation",
  voting: "Voting",
  adopted: "Adopted",
  "not-adopted": "Not adopted",
  withdrawn: "Withdrawn",
  released: "Released",
  "scheduled-review": "Scheduled review",
};

function formatDate(value: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(value);
}

function fixtureMode(): boolean {
  return process.env.PUBLIC_RECORDS_SOURCE !== "database";
}

export async function getPublicProposals(): Promise<Proposal[]> {
  if (fixtureMode()) return proposals;

  const db = getDb();
  const rows = await db
    .select({
      id: proposal.id,
      slug: proposal.slug,
      reference: proposal.reference,
      recordKind: proposal.recordKind,
      updatedAt: proposal.updatedAt,
      revisionId: proposalRevision.id,
      version: proposalRevision.version,
      title: proposalRevision.title,
      summary: proposalRevision.summary,
      category: proposalRevision.category,
      content: proposalRevision.content,
      changeSummary: proposalRevision.changeSummary,
      contentHash: proposalRevision.contentHash,
      submittedAt: proposalRevision.submittedAt,
    })
    .from(proposal)
    .innerJoin(proposalRevision, eq(proposalRevision.proposalId, proposal.id))
    .orderBy(desc(proposalRevision.version));

  const latest = new Map<string, (typeof rows)[number]>();
  const revisionsByProposal = new Map<string, (typeof rows)>();
  for (const row of rows) {
    if (!latest.has(row.slug)) latest.set(row.slug, row);
    const history = revisionsByProposal.get(row.id) ?? [];
    history.push(row);
    revisionsByProposal.set(row.id, history);
  }

  const stageRows = await db
    .select({
      proposalId: proposalStageEvent.proposalId,
      toStage: proposalStageEvent.toStage,
      reason: proposalStageEvent.reason,
      policyVersion: proposalStageEvent.policyVersion,
      occurredAt: proposalStageEvent.occurredAt,
    })
    .from(proposalStageEvent)
    .orderBy(desc(proposalStageEvent.occurredAt));

  const stagesByProposal = new Map<string, typeof stageRows>();
  for (const row of stageRows) {
    const history = stagesByProposal.get(row.proposalId) ?? [];
    history.push(row);
    stagesByProposal.set(row.proposalId, history);
  }

  return [...latest.values()].map((row) => {
    const content = row.content as ProposalRevisionContent;
    const revisions = (revisionsByProposal.get(row.id) ?? []).slice().reverse();
    const stageHistory = (stagesByProposal.get(row.id) ?? []).slice().reverse();

    return {
      recordKind: row.recordKind === "illustrative" ? "illustrative" : "community",
      slug: row.slug,
      reference: row.reference,
      category: row.category,
      title: row.title,
      summary: row.summary,
      stage: stageLabels[stageHistory[stageHistory.length - 1]?.toStage ?? "draft"] ?? "Draft concept",
      updated: formatDate(row.updatedAt ?? row.submittedAt),
      version: String(row.version),
      problem: content.problem,
      direction: content.principle,
      implementationGuidance: content.implementationGuidance ?? undefined,
      scope: content.scope,
      limitations: content.knownLimitations,
      requirements: Array.isArray(content.requirements)
        ? content.requirements.map((requirement) => requirement.text)
        : [],
      questions: content.openQuestions,
      revisionHistory: revisions.map((revision) => ({
        version: String(revision.version),
        date: formatDate(revision.submittedAt),
        changeSummary: revision.changeSummary ?? "Initial submitted revision.",
        contentHash: revision.contentHash,
      })),
      stageHistory: stageHistory.map((event) => ({
        stage: stageLabels[event.toStage] ?? event.toStage,
        date: formatDate(event.occurredAt),
        reason: event.reason,
        policyVersion: event.policyVersion,
      })),
    };
  });
}

export async function getPublicProposal(slug: string): Promise<Proposal | undefined> {
  const record = (await getPublicProposals()).find((item) => item.slug === slug);
  if (!record || fixtureMode()) return record;

  const db = getDb();
  const [identity] = await db
    .select({ id: proposal.id })
    .from(proposal)
    .where(eq(proposal.slug, slug))
    .limit(1);
  if (!identity) return undefined;

  const evidenceRows = await db
    .select({
      title: proposalEvidence.title,
      sourceUrl: proposalEvidence.sourceUrl,
      publisher: proposalEvidence.publisher,
      evidenceType: proposalEvidence.evidenceType,
      claimSupported: proposalEvidence.claimSupported,
      limitations: proposalEvidence.limitations,
      addedAt: proposalEvidence.addedAt,
    })
    .from(proposalEvidence)
    .where(eq(proposalEvidence.proposalId, identity.id))
    .orderBy(desc(proposalEvidence.addedAt));

  const postRows = await db
    .select({
      postId: proposalDiscussionPost.id,
      actorKind: proposalDiscussionPost.actorKind,
      createdAt: proposalDiscussionPost.createdAt,
      version: proposalDiscussionPostVersion.version,
      body: proposalDiscussionPostVersion.body,
      moderationState: proposalDiscussionPostVersion.moderationState,
    })
    .from(proposalDiscussionPost)
    .innerJoin(
      proposalDiscussionPostVersion,
      eq(proposalDiscussionPostVersion.postId, proposalDiscussionPost.id),
    )
    .where(eq(proposalDiscussionPost.proposalId, identity.id))
    .orderBy(desc(proposalDiscussionPostVersion.version));

  const currentPosts = new Map<string, (typeof postRows)[number]>();
  for (const row of postRows) if (!currentPosts.has(row.postId)) currentPosts.set(row.postId, row);

  const objectionRows = await db
    .select({
      id: proposalObjection.id,
      statement: proposalObjection.issueStatement,
      category: proposalObjection.category,
    })
    .from(proposalObjection)
    .where(eq(proposalObjection.proposalId, identity.id));

  const objectionEventRows = await db
    .select({
      objectionId: proposalObjectionEvent.objectionId,
      state: proposalObjectionEvent.state,
      rationale: proposalObjectionEvent.rationale,
    })
    .from(proposalObjectionEvent)
    .innerJoin(
      proposalObjection,
      eq(proposalObjection.id, proposalObjectionEvent.objectionId),
    )
    .where(eq(proposalObjection.proposalId, identity.id))
    .orderBy(desc(proposalObjectionEvent.occurredAt));

  const latestObjectionEvent = new Map<string, (typeof objectionEventRows)[number]>();
  for (const event of objectionEventRows) {
    if (!latestObjectionEvent.has(event.objectionId)) latestObjectionEvent.set(event.objectionId, event);
  }

  const reviewRows = await db
    .select({
      id: proposalReview.id,
      recommendation: proposalReview.recommendation,
      analysis: proposalReview.analysis,
      limitations: proposalReview.limitations,
      submittedAt: proposalReview.submittedAt,
    })
    .from(proposalReview)
    .where(eq(proposalReview.proposalId, identity.id))
    .orderBy(desc(proposalReview.submittedAt));

  const disclosureRows = await db
    .select({
      reviewId: proposalReviewDisclosure.reviewId,
      version: proposalReviewDisclosure.version,
      expertise: proposalReviewDisclosure.expertise,
      affiliations: proposalReviewDisclosure.affiliations,
    })
    .from(proposalReviewDisclosure)
    .innerJoin(proposalReview, eq(proposalReview.id, proposalReviewDisclosure.reviewId))
    .where(eq(proposalReview.proposalId, identity.id))
    .orderBy(desc(proposalReviewDisclosure.version));

  const disclosures = new Map<string, (typeof disclosureRows)[number]>();
  for (const disclosure of disclosureRows) {
    if (!disclosures.has(disclosure.reviewId)) disclosures.set(disclosure.reviewId, disclosure);
  }

  return {
    ...record,
    evidence: evidenceRows.map((item) => ({
      ...item,
      addedAt: formatDate(item.addedAt),
    })),
    discussion: [...currentPosts.values()]
      .filter((post) => post.moderationState === "visible")
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .map((post) => ({
        postId: post.postId,
        body: post.body,
        actorKind: post.actorKind,
        createdAt: formatDate(post.createdAt),
      })),
    objections: objectionRows.map((item) => {
      const event = latestObjectionEvent.get(item.id);
      return {
        statement: item.statement,
        category: item.category,
        state: event?.state ?? "open",
        rationale: event?.rationale ?? "No response recorded yet.",
      };
    }),
    reviews: reviewRows.map((item) => {
      const disclosure = disclosures.get(item.id);
      return {
        recommendation: item.recommendation,
        analysis: item.analysis,
        limitations: item.limitations,
        expertise: disclosure?.expertise,
        affiliations: disclosure?.affiliations ?? "No disclosure recorded.",
        submittedAt: formatDate(item.submittedAt),
      };
    }),
  };
}

export async function isProposalOwner(slug: string, actorId: string): Promise<boolean> {
  if (fixtureMode()) return false;
  const db = getDb();
  const [record] = await db
    .select({ id: proposal.id })
    .from(proposal)
    .where(and(
      eq(proposal.slug, slug),
      eq(proposal.creatorActorId, actorId),
      eq(proposal.recordKind, "community"),
    ))
    .limit(1);
  return Boolean(record);
}


export async function getPublicProposalRevisionHistory(slug: string) {
  if (fixtureMode()) {
    const item = proposals.find((candidate) => candidate.slug === slug);
    return item
      ? { reference: item.reference, slug: item.slug, recordKind: item.recordKind, revisions: [] }
      : undefined;
  }

  const db = getDb();
  const [record] = await db
    .select({ id: proposal.id, reference: proposal.reference, slug: proposal.slug, recordKind: proposal.recordKind })
    .from(proposal)
    .where(eq(proposal.slug, slug))
    .limit(1);
  if (!record) return undefined;

  const rows = await db
    .select({
      id: proposalRevision.id,
      parentRevisionId: proposalRevision.parentRevisionId,
      version: proposalRevision.version,
      title: proposalRevision.title,
      summary: proposalRevision.summary,
      category: proposalRevision.category,
      content: proposalRevision.content,
      changeSummary: proposalRevision.changeSummary,
      contentHash: proposalRevision.contentHash,
      canonicalizationVersion: proposalRevision.canonicalizationVersion,
      submittedAt: proposalRevision.submittedAt,
    })
    .from(proposalRevision)
    .where(eq(proposalRevision.proposalId, record.id))
    .orderBy(asc(proposalRevision.version));

  const hashByRevisionId = new Map(rows.map((row) => [row.id, row.contentHash] as const));
  return {
    reference: record.reference,
    slug: record.slug,
    recordKind: record.recordKind === "illustrative" ? "illustrative" as const : "community" as const,
    revisions: rows.map((row) => ({
      version: row.version,
      contentHash: row.contentHash,
      parentContentHash: row.parentRevisionId
        ? hashByRevisionId.get(row.parentRevisionId) ?? null
        : null,
      hashAlgorithm: "SHA-256" as const,
      canonicalizationVersion: row.canonicalizationVersion,
      submittedAt: row.submittedAt.toISOString(),
      changeSummary: row.changeSummary ?? "Initial submitted revision.",
      snapshot: {
        title: row.title,
        summary: row.summary,
        category: row.category,
        content: row.content as ProposalRevisionContent,
      },
    })),
  };
}


export type PublicDiscussionFeedItem = {
  postId: string;
  proposalSlug: string;
  proposalReference: string;
  proposalTitle: string | null;
  body: string;
  actorKind: string;
  createdAt: string;
};

export async function getPublicDiscussionFeed(): Promise<PublicDiscussionFeedItem[]> {
  if (fixtureMode()) return [];

  const db = getDb();
  const rows = await db
    .select({
      postId: proposalDiscussionPost.id,
      proposalSlug: proposal.slug,
      proposalReference: proposal.reference,
      proposalKind: proposal.recordKind,
      proposalTitle: proposalRevision.title,
      body: proposalDiscussionPostVersion.body,
      actorKind: proposalDiscussionPost.actorKind,
      createdAt: proposalDiscussionPost.createdAt,
      version: proposalDiscussionPostVersion.version,
      moderationState: proposalDiscussionPostVersion.moderationState,
    })
    .from(proposalDiscussionPost)
    .innerJoin(proposal, eq(proposal.id, proposalDiscussionPost.proposalId))
    .leftJoin(proposalRevision, eq(proposalRevision.id, proposalDiscussionPost.revisionId))
    .innerJoin(
      proposalDiscussionPostVersion,
      eq(proposalDiscussionPostVersion.postId, proposalDiscussionPost.id),
    )
    .orderBy(desc(proposalDiscussionPostVersion.version));

  const latest = new Map<string, (typeof rows)[number]>();
  for (const row of rows) if (!latest.has(row.postId)) latest.set(row.postId, row);

  return [...latest.values()]
    .filter((row) => row.moderationState === "visible" && row.proposalKind === "community")
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .map((row) => ({
      postId: row.postId,
      proposalSlug: row.proposalSlug,
      proposalReference: row.proposalReference,
      proposalTitle: row.proposalTitle,
      body: row.body,
      actorKind: row.actorKind,
      createdAt: formatDate(row.createdAt),
    }));
}
