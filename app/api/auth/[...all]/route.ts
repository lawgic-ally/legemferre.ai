import { enforceAuthRateLimit } from "@/lib/security/auth-rate-limit";

export const runtime = "nodejs";

async function handleAuthRequest(request: Request) {
  if (process.env.AUTH_ENABLED !== "true") {
    return Response.json(
      {
        error: "auth_disabled",
        message: "Account access is not enabled in this environment.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (request.method === "POST") {
    try {
      const rateLimitResponse = await enforceAuthRateLimit(request);
      if (rateLimitResponse) return rateLimitResponse;
    } catch {
      // Fail closed: never pass credentials to Better Auth if abuse controls
      // or their database table are unavailable.
      return Response.json(
        {
          error: "security_controls_unavailable",
          message: "Account access is temporarily unavailable.",
        },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }
  }

  const { auth } = await import("@/lib/auth");
  return auth.handler(request);
}

export const GET = handleAuthRequest;
export const POST = handleAuthRequest;
