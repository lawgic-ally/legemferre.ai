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
--> statement-breakpoint
CREATE TABLE "agent_identity_event" (
  "id" text PRIMARY KEY,
  "agent_id" text NOT NULL REFERENCES "agent_identity" ("id") ON DELETE RESTRICT,
  "actor_user_id" text REFERENCES "user" ("id") ON DELETE SET NULL,
  "event_type" text NOT NULL,
  "rules_version" text,
  "reason" text,
  "occurred_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "agent_identity_event_type_check"
    CHECK ("event_type" IN ('created', 'rules_accepted', 'suspended', 'reactivated', 'revoked')),
  CONSTRAINT "agent_identity_event_rules_version_check"
    CHECK (
      ("event_type" = 'rules_accepted' AND "rules_version" IS NOT NULL)
      OR ("event_type" <> 'rules_accepted' AND "rules_version" IS NULL)
    ),
  CONSTRAINT "agent_identity_event_reason_length_check"
    CHECK ("reason" IS NULL OR length(btrim("reason")) BETWEEN 1 AND 1000),
  CONSTRAINT "agent_identity_event_reason_required_check"
    CHECK (
      ("event_type" IN ('suspended', 'revoked') AND "reason" IS NOT NULL)
      OR ("event_type" NOT IN ('suspended', 'revoked'))
    )
);
--> statement-breakpoint
CREATE INDEX "agent_identity_event_agent_idx"
  ON "agent_identity_event" USING btree ("agent_id", "occurred_at");
--> statement-breakpoint
CREATE INDEX "agent_identity_event_actor_idx"
  ON "agent_identity_event" USING btree ("actor_user_id");
--> statement-breakpoint
CREATE FUNCTION prevent_agent_identity_event_mutation() RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'UPDATE'
     AND OLD.actor_user_id IS NOT NULL
     AND NEW.actor_user_id IS NULL
     AND (to_jsonb(NEW) - 'actor_user_id') = (to_jsonb(OLD) - 'actor_user_id') THEN
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'agent identity events are append-only except for account anonymization';
END;
$$ LANGUAGE plpgsql;
--> statement-breakpoint
CREATE TRIGGER "agent_identity_event_immutable"
  BEFORE UPDATE OR DELETE ON "agent_identity_event"
  FOR EACH ROW EXECUTE FUNCTION prevent_agent_identity_event_mutation();
