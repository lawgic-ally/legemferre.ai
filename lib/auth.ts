import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth/minimal";
import { authSchema } from "@/lib/db/schema";
import { getDb, getPool } from "@/lib/db";
import { sendAuthEmail } from "@/lib/email";

const secret = process.env.BETTER_AUTH_SECRET;
if (!secret || secret.length < 32) {
  throw new Error("BETTER_AUTH_SECRET must be set to a random value of at least 32 characters.");
}

const appUrl = process.env.BETTER_AUTH_URL;
const trustedOrigins = process.env.BETTER_AUTH_TRUSTED_ORIGINS
  ?.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const auth = betterAuth({
  appName: "Legem Ferre",
  secret,
  baseURL: appUrl,
  ...(trustedOrigins?.length ? { trustedOrigins } : {}),
  database: drizzleAdapter(getDb(), {
    provider: "pg",
    schema: authSchema,
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 12,
    maxPasswordLength: 128,
    resetPasswordTokenExpiresIn: 60 * 60,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await sendAuthEmail({
        to: user.email,
        subject: "Reset your Legem Ferre password",
        text: `Use this one-time link to reset your password: ${url}\n\nIf you did not request this, you can ignore this email.`,
      });
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    expiresIn: 60 * 60 * 24,
    sendVerificationEmail: async ({ user, url }) => {
      await sendAuthEmail({
        to: user.email,
        subject: "Verify your Legem Ferre email",
        text: `Verify your email address to activate your account: ${url}\n\nIf you did not create an account, you can ignore this email.`,
      });
    },
  },
  user: {
    deleteUser: {
      enabled: true,
      sendDeleteAccountVerification: async ({ user, url }) => {
        await sendAuthEmail({
          to: user.email,
          subject: "Confirm your Legem Ferre account deletion",
          text: `Confirm deletion of your account using this one-time link: ${url}\n\nYour public contributions will remain in the standards record under a neutral “Deleted account” label. If you did not request deletion, ignore this email.`,
        });
      },
      beforeDelete: async (user) => {
        // Keep the public standards record while removing its link to the account.
        // Auth remains disabled until email delivery and the privacy gates are complete.
        const actorColumns = [
          ["proposal", "creator_actor_id"],
          ["proposal_revision", "author_actor_id"],
          ["proposal_evidence", "added_by_actor_id"],
          ["proposal_discussion_post", "actor_id"],
          ["proposal_objection", "author_actor_id"],
          ["proposal_objection_event", "actor_id"],
          ["proposal_review", "reviewer_actor_id"],
          ["proposal_stage_event", "actor_id"],
          ["proposal_discussion_report", "reporter_actor_id"],
          ["proposal_discussion_moderation_event", "moderator_actor_id"],
          ["proposal_discussion_report_review_event", "moderator_actor_id"],
        ] as const;
        const client = await getPool().connect();

        try {
          await client.query("BEGIN");
          for (const [table, column] of actorColumns) {
            await client.query(
              `UPDATE "${table}" SET "${column}" = $1 WHERE "${column}" = $2`,
              ["deleted-account", user.id],
            );
          }
          await client.query("COMMIT");
        } catch (error) {
          await client.query("ROLLBACK").catch(() => undefined);
          throw error;
        } finally {
          client.release();
        }
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,
    updateAge: 60 * 60 * 24,
  },
  advanced: {
    ipAddress: {
      // The privacy-first initial configuration does not persist IP addresses.
      // This disables Better Auth's IP-based built-in rate limiter too. Keep
      // AUTH_ENABLED off until a separate abuse-control design is in place.
      disableIpTracking: true,
    },
  },
});
