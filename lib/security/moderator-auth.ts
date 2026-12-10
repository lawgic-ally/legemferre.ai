import { headers } from "next/headers";

type ModeratorResult =
  | { ok: true; actorId: string }
  | { ok: false; response: Response };

const noStore = { "Cache-Control": "no-store" };

function fail(status: number, error: string): ModeratorResult {
  return { ok: false, response: Response.json({ error }, { status, headers: noStore }) };
}

export async function getModerator(request: Request, requireSameOrigin = false): Promise<ModeratorResult> {
  if (process.env.AUTH_ENABLED !== "true" || process.env.MODERATION_ENABLED !== "true") {
    return fail(404, "not_found");
  }

  if (requireSameOrigin) {
    try {
      const origin = request.headers.get("origin");
      if (!origin || new URL(origin).origin !== new URL(request.url).origin) return fail(403, "invalid_origin");
    } catch {
      return fail(403, "invalid_origin");
    }
  }

  try {
    const { auth } = await import("@/lib/auth");
    const session = await auth.api.getSession({
      headers: await headers(),
      query: { disableCookieCache: true },
    });
    if (!session) return fail(401, "authentication_required");
    if (!session.user.emailVerified) return fail(403, "verified_email_required");

    const allowlist = (process.env.MODERATOR_USER_IDS ?? "")
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);
    if (!allowlist.includes(session.user.id)) return fail(404, "not_found");

    return { ok: true, actorId: session.user.id };
  } catch {
    return fail(503, "moderation_unavailable");
  }
}

export const moderationNoStore = noStore;
