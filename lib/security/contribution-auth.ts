import { headers } from "next/headers";

type ContributorResult =
  | { ok: true; actorId: string }
  | { ok: false; response: Response };

const noStore = { "Cache-Control": "no-store" };

function failure(status: number, error: string): ContributorResult {
  return {
    ok: false,
    response: Response.json({ error }, { status, headers: noStore }),
  };
}

/** Enforces the same-origin, verified-human boundary for contribution writes. */
export async function getVerifiedContributor(request: Request): Promise<ContributorResult> {
  if (process.env.AUTH_ENABLED !== "true") {
    return failure(503, "participation_disabled");
  }

  const origin = request.headers.get("origin");
  try {
    if (!origin || new URL(origin).origin !== new URL(request.url).origin) {
      return failure(403, "invalid_origin");
    }
  } catch {
    return failure(403, "invalid_origin");
  }

  try {
    const { auth } = await import("@/lib/auth");
    const session = await auth.api.getSession({
      headers: await headers(),
      query: { disableCookieCache: true },
    });
    if (!session) return failure(401, "authentication_required");
    if (!session.user.emailVerified) return failure(403, "verified_email_required");
    return { ok: true, actorId: session.user.id };
  } catch {
    return failure(503, "participation_unavailable");
  }
}
