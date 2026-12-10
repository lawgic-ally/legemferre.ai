CREATE TABLE IF NOT EXISTS "proposal_discussion_report" (
  "id" text PRIMARY KEY,
  "post_id" text NOT NULL REFERENCES "proposal_discussion_post"("id") ON DELETE RESTRICT,
  "reporter_actor_id" text NOT NULL,
  "category" text NOT NULL CHECK ("category" IN ('abuse', 'privacy', 'off-topic', 'other')),
  "details" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "proposal_discussion_report_details_length_check"
    CHECK ("details" IS NULL OR length("details") <= 1000),
  CONSTRAINT "proposal_discussion_report_unique_reporter_post"
    UNIQUE ("post_id", "reporter_actor_id")
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "proposal_discussion_report_created_idx"
  ON "proposal_discussion_report" USING btree ("created_at");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "proposal_discussion_moderation_event" (
  "id" text PRIMARY KEY,
  "post_id" text NOT NULL REFERENCES "proposal_discussion_post"("id") ON DELETE RESTRICT,
  "post_version_id" text NOT NULL REFERENCES "proposal_discussion_post_version"("id") ON DELETE RESTRICT,
  "moderator_actor_id" text NOT NULL,
  "action" text NOT NULL CHECK ("action" IN ('publish', 'hide')),
  "reason" text NOT NULL CHECK (length("reason") BETWEEN 3 AND 1000),
  "occurred_at" timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "proposal_discussion_moderation_post_idx"
  ON "proposal_discussion_moderation_event" USING btree ("post_id", "occurred_at");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "proposal_discussion_report_review_event" (
  "id" text PRIMARY KEY,
  "report_id" text NOT NULL REFERENCES "proposal_discussion_report"("id") ON DELETE RESTRICT,
  "moderator_actor_id" text NOT NULL,
  "state" text NOT NULL CHECK ("state" IN ('under-review', 'dismissed', 'action-taken')),
  "reason" text NOT NULL CHECK (length(reason) BETWEEN 3 AND 1000),
  "occurred_at" timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "proposal_discussion_report_review_idx"
  ON "proposal_discussion_report_review_event" USING btree ("report_id", "occurred_at");
--> statement-breakpoint
CREATE FUNCTION prevent_discussion_audit_mutation() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'discussion audit records are append-only';
END;
$$ LANGUAGE plpgsql;
--> statement-breakpoint
CREATE TRIGGER "proposal_discussion_moderation_immutable"
  BEFORE UPDATE OR DELETE ON "proposal_discussion_moderation_event"
  FOR EACH ROW EXECUTE FUNCTION prevent_discussion_audit_mutation();
--> statement-breakpoint
CREATE TRIGGER "proposal_discussion_report_review_immutable"
  BEFORE UPDATE OR DELETE ON "proposal_discussion_report_review_event"
  FOR EACH ROW EXECUTE FUNCTION prevent_discussion_audit_mutation();
