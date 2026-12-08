import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export type ProposalRequirement = {
  key: string;
  text: string;
  rationale?: string;
};

export type ProposalRevisionContent = {
  problem: string;
  scope: string;
  principle: string;
  requirements: ProposalRequirement[];
  implementationGuidance: string | null;
  knownLimitations: string[];
  openQuestions: string[];
};

export const proposal = pgTable(
  "proposal",
  {
    id: text("id").primaryKey(),
    reference: text("reference").notNull(),
    slug: text("slug").notNull(),
    creatorActorId: text("creator_actor_id").notNull(),
    creatorKind: text("creator_kind").notNull(),
    recordKind: text("record_kind").notNull().default("community"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("proposal_reference_unique").on(table.reference),
    uniqueIndex("proposal_slug_unique").on(table.slug),
    index("proposal_created_at_idx").on(table.createdAt),
  ],
);

export const proposalRevision = pgTable(
  "proposal_revision",
  {
    id: text("id").primaryKey(),
    proposalId: text("proposal_id").notNull().references(() => proposal.id, { onDelete: "restrict" }),
    version: integer("version").notNull(),
    parentRevisionId: text("parent_revision_id"),
    title: text("title").notNull(),
    summary: text("summary").notNull(),
    category: text("category").notNull(),
    content: jsonb("content").$type<ProposalRevisionContent>().notNull(),
    changeSummary: text("change_summary"),
    authorActorId: text("author_actor_id").notNull(),
    authorKind: text("author_kind").notNull(),
    contentHash: text("content_hash").notNull(),
    canonicalizationVersion: integer("canonicalization_version").notNull().default(1),
    submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("proposal_revision_version_unique").on(table.proposalId, table.version),
    index("proposal_revision_proposal_idx").on(table.proposalId, table.submittedAt),
    index("proposal_revision_parent_idx").on(table.parentRevisionId),
  ],
);

export const proposalEvidence = pgTable(
  "proposal_evidence",
  {
    id: text("id").primaryKey(),
    proposalId: text("proposal_id").notNull().references(() => proposal.id, { onDelete: "restrict" }),
    revisionId: text("revision_id").notNull().references(() => proposalRevision.id, { onDelete: "restrict" }),
    title: text("title").notNull(),
    sourceUrl: text("source_url").notNull(),
    publisher: text("publisher"),
    publicationDate: timestamp("publication_date", { withTimezone: true }),
    evidenceType: text("evidence_type").notNull(),
    claimSupported: text("claim_supported").notNull(),
    limitations: text("limitations"),
    addedByActorId: text("added_by_actor_id").notNull(),
    addedAt: timestamp("added_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("proposal_evidence_revision_idx").on(table.revisionId),
    index("proposal_evidence_proposal_idx").on(table.proposalId),
  ],
);

export const proposalDiscussionPost = pgTable(
  "proposal_discussion_post",
  {
    id: text("id").primaryKey(),
    proposalId: text("proposal_id").notNull().references(() => proposal.id, { onDelete: "restrict" }),
    revisionId: text("revision_id").references(() => proposalRevision.id, { onDelete: "restrict" }),
    parentPostId: text("parent_post_id"),
    actorId: text("actor_id").notNull(),
    actorKind: text("actor_kind").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("proposal_discussion_proposal_created_idx").on(table.proposalId, table.createdAt),
    index("proposal_discussion_revision_idx").on(table.revisionId),
    index("proposal_discussion_parent_idx").on(table.parentPostId),
  ],
);

export const proposalDiscussionPostVersion = pgTable(
  "proposal_discussion_post_version",
  {
    id: text("id").primaryKey(),
    postId: text("post_id").notNull().references(() => proposalDiscussionPost.id, { onDelete: "restrict" }),
    version: integer("version").notNull(),
    body: text("body").notNull(),
    moderationState: text("moderation_state").notNull().default("visible"),
    moderationReason: text("moderation_reason"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("proposal_post_version_unique").on(table.postId, table.version),
    index("proposal_post_version_post_idx").on(table.postId, table.createdAt),
  ],
);

export const proposalObjection = pgTable(
  "proposal_objection",
  {
    id: text("id").primaryKey(),
    proposalId: text("proposal_id").notNull().references(() => proposal.id, { onDelete: "restrict" }),
    revisionId: text("revision_id").notNull().references(() => proposalRevision.id, { onDelete: "restrict" }),
    discussionPostId: text("discussion_post_id").references(() => proposalDiscussionPost.id, { onDelete: "restrict" }),
    authorActorId: text("author_actor_id").notNull(),
    issueStatement: text("issue_statement").notNull(),
    category: text("category").notNull(),
    severityRationale: text("severity_rationale"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("proposal_objection_revision_idx").on(table.revisionId),
    index("proposal_objection_proposal_idx").on(table.proposalId),
  ],
);

export const proposalObjectionEvent = pgTable(
  "proposal_objection_event",
  {
    id: text("id").primaryKey(),
    objectionId: text("objection_id").notNull().references(() => proposalObjection.id, { onDelete: "restrict" }),
    state: text("state").notNull(),
    rationale: text("rationale").notNull(),
    responsePostId: text("response_post_id").references(() => proposalDiscussionPost.id, { onDelete: "restrict" }),
    actorId: text("actor_id").notNull(),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("proposal_objection_event_idx").on(table.objectionId, table.occurredAt)],
);

export const proposalReview = pgTable(
  "proposal_review",
  {
    id: text("id").primaryKey(),
    proposalId: text("proposal_id").notNull().references(() => proposal.id, { onDelete: "restrict" }),
    revisionId: text("revision_id").notNull().references(() => proposalRevision.id, { onDelete: "restrict" }),
    reviewerActorId: text("reviewer_actor_id").notNull(),
    recommendation: text("recommendation").notNull(),
    analysis: text("analysis").notNull(),
    limitations: text("limitations"),
    submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("proposal_review_revision_idx").on(table.revisionId),
    index("proposal_review_proposal_idx").on(table.proposalId),
  ],
);

export const proposalReviewDisclosure = pgTable(
  "proposal_review_disclosure",
  {
    id: text("id").primaryKey(),
    reviewId: text("review_id").notNull().references(() => proposalReview.id, { onDelete: "restrict" }),
    version: integer("version").notNull(),
    expertise: text("expertise"),
    affiliations: text("affiliations").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("proposal_review_disclosure_version_unique").on(table.reviewId, table.version)],
);

export const proposalStageEvent = pgTable(
  "proposal_stage_event",
  {
    id: text("id").primaryKey(),
    proposalId: text("proposal_id").notNull().references(() => proposal.id, { onDelete: "restrict" }),
    fromStage: text("from_stage"),
    toStage: text("to_stage").notNull(),
    actorId: text("actor_id").notNull(),
    reason: text("reason").notNull(),
    checklistSnapshot: jsonb("checklist_snapshot").$type<Record<string, boolean>>().notNull(),
    policyVersion: text("policy_version").notNull(),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("proposal_stage_event_idx").on(table.proposalId, table.occurredAt)],
);

export const proposalSchema = {
  proposal,
  proposalRevision,
  proposalEvidence,
  proposalDiscussionPost,
  proposalDiscussionPostVersion,
  proposalObjection,
  proposalObjectionEvent,
  proposalReview,
  proposalReviewDisclosure,
  proposalStageEvent,
};
