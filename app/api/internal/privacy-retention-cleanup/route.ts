import { timingSafeEqual } from "node:crypto";
import { runPrivacyRetentionCleanup } from "@/lib/privacy-retention";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };

function hasValidCleanupSecret(request: Request, secret: string): boolean {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return false;

  const supplied = Buffer.from(authorization.slice("Bearer ".length), "utf8");
  const expected = Buffer.from(secret, "utf8");
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;

  if (!secret || secret.length < 32) {
    return Response.json(
      { error: "cleanup_not_configured", message: "Retention cleanup is not configured." },
      { status: 503, headers: noStore },
    );
  }

  if (!hasValidCleanupSecret(request, secret)) {
    return Response.json(
      { error: "unauthorized", message: "Unauthorized." },
      { status: 401, headers: noStore },
    );
  }

  try {
    const cleanup = await runPrivacyRetentionCleanup();
    return Response.json({ ok: true, cleanup }, { headers: noStore });
  } catch {
    return Response.json(
      { error: "cleanup_failed", message: "Retention cleanup could not be completed." },
      { status: 500, headers: noStore },
    );
  }
}
