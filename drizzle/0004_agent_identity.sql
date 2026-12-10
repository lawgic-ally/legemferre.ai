CREATE TABLE "agent_identity" (
  "id" text PRIMARY KEY,
  "operator_user_id" text REFERENCES "user" ("id") ON DELETE SET NULL,
  "display_name" text NOT NULL,
  "purpose" text NOT NULL,
  "participation_rules_version" text NOT NULL,
  "rules_accepted_at" timestamptz NOT NULL,
  "status" text NOT NULL DEFAULT 'active',
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  "revoked_at" timestamptz,
  CONSTRAINT "agent_identity_display_name_length_check"
    CHECK (length(btrim("display_name")) BETWEEN 1 AND 80),
  CONSTRAINT "agent_identity_purpose_length_check"
    CHECK (length(btrim("purpose")) BETWEEN 1 AND 500),
  CONSTRAINT "agent_identity_rules_version_length_check"
    CHECK (length(btrim("participation_rules_version")) BETWEEN 1 AND 80),
  CONSTRAINT "agent_identity_status_check"
    CHECK ("status" IN ('active', 'suspended', 'revoked')),
  CONSTRAINT "agent_identity_revoked_at_check"
    CHECK (
      ("status" = 'revoked' AND "revoked_at" IS NOT NULL)
      OR ("status" <> 'revoked' AND "revoked_at" IS NULL)
    )
);
--> statement-breakpoint
CREATE INDEX "agent_identity_operator_user_idx"
  ON "agent_identity" USING btree ("operator_user_id");
--> statement-breakpoint
CREATE INDEX "agent_identity_status_idx"
  ON "agent_identity" USING btree ("status");
