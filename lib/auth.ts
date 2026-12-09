import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth/minimal";
import { authSchema } from "@/lib/db/schema";
import { getDb } from "@/lib/db";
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
