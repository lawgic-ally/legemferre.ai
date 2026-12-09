import { getPool } from "@/lib/db";

export type PrivacyRetentionCleanupSummary = {
  deletedUnverifiedAccounts: number;
  deletedExpiredVerificationTokens: number;
  deletedVerificationTokensForExpiredAccounts: number;
  deletedExpiredSessions: number;
  deletedExpiredRateLimitBuckets: number;
};

/**
 * Applies the account retention defaults in PRIVACY_RETENTION_POLICY.md.
 * The caller must enforce an administrative secret; this function returns
 * counts only and never returns account identifiers or email addresses.
 */
export async function runPrivacyRetentionCleanup(): Promise<PrivacyRetentionCleanupSummary> {
  const client = await getPool().connect();

  try {
    await client.query("BEGIN");

    const expiredVerification = await client.query(
      'DELETE FROM "verification" WHERE "expiresAt" <= now()',
    );

    const unverifiedAccountTokens = await client.query(
      `DELETE FROM "verification" AS v
       USING "user" AS u
       WHERE u."emailVerified" = false
         AND u."createdAt" <= now() - interval '7 days'
         AND lower(v."identifier") = lower(u."email")`,
    );

    const unverifiedAccounts = await client.query(
      `DELETE FROM "user"
       WHERE "emailVerified" = false
         AND "createdAt" <= now() - interval '7 days'`,
    );

    const expiredSessions = await client.query(
      'DELETE FROM "session" WHERE "expiresAt" <= now()',
    );

    const expiredRateLimitBuckets = await client.query(
      'DELETE FROM "auth_rate_limit" WHERE "expires_at" <= now()',
    );

    await client.query("COMMIT");

    return {
      deletedUnverifiedAccounts: unverifiedAccounts.rowCount ?? 0,
      deletedExpiredVerificationTokens: expiredVerification.rowCount ?? 0,
      deletedVerificationTokensForExpiredAccounts: unverifiedAccountTokens.rowCount ?? 0,
      deletedExpiredSessions: expiredSessions.rowCount ?? 0,
      deletedExpiredRateLimitBuckets: expiredRateLimitBuckets.rowCount ?? 0,
    };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}
