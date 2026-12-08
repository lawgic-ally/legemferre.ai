export const runtime = "nodejs";

async function handleAuthRequest(request: Request) {
  if (process.env.AUTH_ENABLED !== "true") {
    return Response.json(
      {
        error: "auth_disabled",
        message: "Account access is not enabled in this environment.",
      },
      { status: 503 },
    );
  }

  const { auth } = await import("@/lib/auth");
  return auth.handler(request);
}

export const GET = handleAuthRequest;
export const POST = handleAuthRequest;
