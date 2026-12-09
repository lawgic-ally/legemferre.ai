CREATE TABLE IF NOT EXISTS "auth_rate_limit" (
  "bucket_hash" text PRIMARY KEY,
  "window_started_at" timestamptz NOT NULL,
  "request_count" integer NOT NULL CHECK ("request_count" >= 1),
  "expires_at" timestamptz NOT NULL,
  CONSTRAINT "auth_rate_limit_bucket_hash_sha256_check"
    CHECK (length("bucket_hash") = 64)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "auth_rate_limit_expires_at_idx"
  ON "auth_rate_limit" USING btree ("expires_at");
