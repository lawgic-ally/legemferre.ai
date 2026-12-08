CREATE TABLE "account" (
	"id" text PRIMARY KEY NOT NULL,
	"accountId" text NOT NULL,
	"providerId" text NOT NULL,
	"userId" text NOT NULL,
	"accessToken" text,
	"refreshToken" text,
	"idToken" text,
	"accessTokenExpiresAt" timestamp with time zone,
	"refreshTokenExpiresAt" timestamp with time zone,
	"scope" text,
	"password" text,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY NOT NULL,
	"expiresAt" timestamp with time zone NOT NULL,
	"token" text NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"userId" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"emailVerified" boolean DEFAULT false NOT NULL,
	"image" text,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expiresAt" timestamp with time zone NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "proposal" (
	"id" text PRIMARY KEY NOT NULL,
	"reference" text NOT NULL,
	"slug" text NOT NULL,
	"creator_actor_id" text NOT NULL,
	"creator_kind" text NOT NULL,
	"record_kind" text DEFAULT 'community' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "proposal_discussion_post" (
	"id" text PRIMARY KEY NOT NULL,
	"proposal_id" text NOT NULL,
	"revision_id" text,
	"parent_post_id" text,
	"actor_id" text NOT NULL,
	"actor_kind" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "proposal_discussion_post_version" (
	"id" text PRIMARY KEY NOT NULL,
	"post_id" text NOT NULL,
	"version" integer NOT NULL,
	"body" text NOT NULL,
	"moderation_state" text DEFAULT 'visible' NOT NULL,
	"moderation_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "proposal_evidence" (
	"id" text PRIMARY KEY NOT NULL,
	"proposal_id" text NOT NULL,
	"revision_id" text NOT NULL,
	"title" text NOT NULL,
	"source_url" text NOT NULL,
	"publisher" text,
	"publication_date" timestamp with time zone,
	"evidence_type" text NOT NULL,
	"claim_supported" text NOT NULL,
	"limitations" text,
	"added_by_actor_id" text NOT NULL,
	"added_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "proposal_objection" (
	"id" text PRIMARY KEY NOT NULL,
	"proposal_id" text NOT NULL,
	"revision_id" text NOT NULL,
	"discussion_post_id" text,
	"author_actor_id" text NOT NULL,
	"issue_statement" text NOT NULL,
	"category" text NOT NULL,
	"severity_rationale" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "proposal_objection_event" (
	"id" text PRIMARY KEY NOT NULL,
	"objection_id" text NOT NULL,
	"state" text NOT NULL,
	"rationale" text NOT NULL,
	"response_post_id" text,
	"actor_id" text NOT NULL,
	"occurred_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "proposal_review" (
	"id" text PRIMARY KEY NOT NULL,
	"proposal_id" text NOT NULL,
	"revision_id" text NOT NULL,
	"reviewer_actor_id" text NOT NULL,
	"recommendation" text NOT NULL,
	"analysis" text NOT NULL,
	"limitations" text,
	"submitted_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "proposal_review_disclosure" (
	"id" text PRIMARY KEY NOT NULL,
	"review_id" text NOT NULL,
	"version" integer NOT NULL,
	"expertise" text,
	"affiliations" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "proposal_revision" (
	"id" text PRIMARY KEY NOT NULL,
	"proposal_id" text NOT NULL,
	"version" integer NOT NULL,
	"parent_revision_id" text,
	"title" text NOT NULL,
	"summary" text NOT NULL,
	"category" text NOT NULL,
	"content" jsonb NOT NULL,
	"change_summary" text,
	"author_actor_id" text NOT NULL,
	"author_kind" text NOT NULL,
	"content_hash" text NOT NULL,
	"canonicalization_version" integer DEFAULT 1 NOT NULL,
	"submitted_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "proposal_stage_event" (
	"id" text PRIMARY KEY NOT NULL,
	"proposal_id" text NOT NULL,
	"from_stage" text,
	"to_stage" text NOT NULL,
	"actor_id" text NOT NULL,
	"reason" text NOT NULL,
	"checklist_snapshot" jsonb NOT NULL,
	"policy_version" text NOT NULL,
	"occurred_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proposal_discussion_post" ADD CONSTRAINT "proposal_discussion_post_proposal_id_proposal_id_fk" FOREIGN KEY ("proposal_id") REFERENCES "public"."proposal"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proposal_discussion_post" ADD CONSTRAINT "proposal_discussion_post_revision_id_proposal_revision_id_fk" FOREIGN KEY ("revision_id") REFERENCES "public"."proposal_revision"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proposal_discussion_post_version" ADD CONSTRAINT "proposal_discussion_post_version_post_id_proposal_discussion_post_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."proposal_discussion_post"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proposal_evidence" ADD CONSTRAINT "proposal_evidence_proposal_id_proposal_id_fk" FOREIGN KEY ("proposal_id") REFERENCES "public"."proposal"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proposal_evidence" ADD CONSTRAINT "proposal_evidence_revision_id_proposal_revision_id_fk" FOREIGN KEY ("revision_id") REFERENCES "public"."proposal_revision"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proposal_objection" ADD CONSTRAINT "proposal_objection_proposal_id_proposal_id_fk" FOREIGN KEY ("proposal_id") REFERENCES "public"."proposal"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proposal_objection" ADD CONSTRAINT "proposal_objection_revision_id_proposal_revision_id_fk" FOREIGN KEY ("revision_id") REFERENCES "public"."proposal_revision"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proposal_objection" ADD CONSTRAINT "proposal_objection_discussion_post_id_proposal_discussion_post_id_fk" FOREIGN KEY ("discussion_post_id") REFERENCES "public"."proposal_discussion_post"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proposal_objection_event" ADD CONSTRAINT "proposal_objection_event_objection_id_proposal_objection_id_fk" FOREIGN KEY ("objection_id") REFERENCES "public"."proposal_objection"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proposal_objection_event" ADD CONSTRAINT "proposal_objection_event_response_post_id_proposal_discussion_post_id_fk" FOREIGN KEY ("response_post_id") REFERENCES "public"."proposal_discussion_post"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proposal_review" ADD CONSTRAINT "proposal_review_proposal_id_proposal_id_fk" FOREIGN KEY ("proposal_id") REFERENCES "public"."proposal"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proposal_review" ADD CONSTRAINT "proposal_review_revision_id_proposal_revision_id_fk" FOREIGN KEY ("revision_id") REFERENCES "public"."proposal_revision"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proposal_review_disclosure" ADD CONSTRAINT "proposal_review_disclosure_review_id_proposal_review_id_fk" FOREIGN KEY ("review_id") REFERENCES "public"."proposal_review"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proposal_revision" ADD CONSTRAINT "proposal_revision_proposal_id_proposal_id_fk" FOREIGN KEY ("proposal_id") REFERENCES "public"."proposal"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proposal_stage_event" ADD CONSTRAINT "proposal_stage_event_proposal_id_proposal_id_fk" FOREIGN KEY ("proposal_id") REFERENCES "public"."proposal"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "account_user_id_idx" ON "account" USING btree ("userId");--> statement-breakpoint
CREATE UNIQUE INDEX "session_token_unique" ON "session" USING btree ("token");--> statement-breakpoint
CREATE INDEX "session_user_id_idx" ON "session" USING btree ("userId");--> statement-breakpoint
CREATE UNIQUE INDEX "user_email_unique" ON "user" USING btree ("email");--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "verification" USING btree ("identifier");--> statement-breakpoint
CREATE UNIQUE INDEX "proposal_reference_unique" ON "proposal" USING btree ("reference");--> statement-breakpoint
CREATE UNIQUE INDEX "proposal_slug_unique" ON "proposal" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "proposal_created_at_idx" ON "proposal" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "proposal_discussion_proposal_created_idx" ON "proposal_discussion_post" USING btree ("proposal_id","created_at");--> statement-breakpoint
CREATE INDEX "proposal_discussion_revision_idx" ON "proposal_discussion_post" USING btree ("revision_id");--> statement-breakpoint
CREATE INDEX "proposal_discussion_parent_idx" ON "proposal_discussion_post" USING btree ("parent_post_id");--> statement-breakpoint
CREATE UNIQUE INDEX "proposal_post_version_unique" ON "proposal_discussion_post_version" USING btree ("post_id","version");--> statement-breakpoint
CREATE INDEX "proposal_post_version_post_idx" ON "proposal_discussion_post_version" USING btree ("post_id","created_at");--> statement-breakpoint
CREATE INDEX "proposal_evidence_revision_idx" ON "proposal_evidence" USING btree ("revision_id");--> statement-breakpoint
CREATE INDEX "proposal_evidence_proposal_idx" ON "proposal_evidence" USING btree ("proposal_id");--> statement-breakpoint
CREATE INDEX "proposal_objection_revision_idx" ON "proposal_objection" USING btree ("revision_id");--> statement-breakpoint
CREATE INDEX "proposal_objection_proposal_idx" ON "proposal_objection" USING btree ("proposal_id");--> statement-breakpoint
CREATE INDEX "proposal_objection_event_idx" ON "proposal_objection_event" USING btree ("objection_id","occurred_at");--> statement-breakpoint
CREATE INDEX "proposal_review_revision_idx" ON "proposal_review" USING btree ("revision_id");--> statement-breakpoint
CREATE INDEX "proposal_review_proposal_idx" ON "proposal_review" USING btree ("proposal_id");--> statement-breakpoint
CREATE UNIQUE INDEX "proposal_review_disclosure_version_unique" ON "proposal_review_disclosure" USING btree ("review_id","version");--> statement-breakpoint
CREATE UNIQUE INDEX "proposal_revision_version_unique" ON "proposal_revision" USING btree ("proposal_id","version");--> statement-breakpoint
CREATE INDEX "proposal_revision_proposal_idx" ON "proposal_revision" USING btree ("proposal_id","submitted_at");--> statement-breakpoint
CREATE INDEX "proposal_revision_parent_idx" ON "proposal_revision" USING btree ("parent_revision_id");--> statement-breakpoint
CREATE INDEX "proposal_stage_event_idx" ON "proposal_stage_event" USING btree ("proposal_id","occurred_at");