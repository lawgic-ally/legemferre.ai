import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { getPool } from "@/lib/db";

const NETWORK_RULE = { windowSeconds: 15 * 60, maxRequests: 30 };
const BODY_LIMIT_BYTES = 16 * 1024;

type Rule = {
  scope: string;
  windowSeconds: number;
  maxRequests: number;
};

const EMAIL_RULES: Array<{ suffix: string; rule: Rule }> = [
  {
    suffix: "/sign-in/email",
    rule: { scope: "sign-in-email", windowSeconds: 15 * 60, maxRequests: 10 },
  },
  {
    suffix: "/sign-up/email",
    rule: { scope: "sign-up-email", windowSeconds: 60 * 60, maxRequests: 4 },
  },
  {
    suffix: "/forget-password",
    rule: { scope: "password-reset-email", windowSeconds: 60 * 60, maxRequests: 3 },
  },
  {
    suffix: "/send-verification-email",
    rule: { scope: "verification-email", windowSeconds: 60 * 60, maxRequests: 3 },
  },
];

function ipv4NetworkPrefix(ip: string): string {
  const octets = ip.split(".");
  return `${octets[0]}.${octets[1]}.${octets[2]}.0/24`;
}

function expandedIpv6(ip: string): string[] | null {
  let address = ip.toLowerCase();

  if (address.includes(".")) {
    const lastColon = address.lastIndexOf(":");
    const ipv4 = address.slice(lastColon + 1);
    if (isIP(ipv4) !== 4) return null;
    const octets = ipv4.split(".").map(Number);
    const high = ((octets[0] << 8) | octets[1]).toString(16);
    const low = ((octets[2] << 8) | octets[3]).toString(16);
    address = `${address.slice(0, lastColon)}:${high}:${low}`;
  }

  const halves = address.split("::");
  if (halves.length > 2) return null;
  const left = halves[0] ? halves[0].split(":") : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const missing = 8 - left.length - right.length;
  if ((halves.length === 1 && missing !== 0) || (halves.length === 2 && missing < 1)) {
    return null;
  }

  const groups = [...left, ...Array(missing).fill("0"), ...right];
  return groups.length === 8 ? groups.map((group) => group.padStart(4, "0")) : null;
}

function networkPrefix(ip: string): string | null {
  const unwrapped = ip.startsWith("[") && ip.endsWith("]") ? ip.slice(1, -1) : ip;
  const version = isIP(unwrapped);
  if (version === 4) return ipv4NetworkPrefix(unwrapped);
  if (version !== 6) return null;

  const groups = expandedIpv6(unwrapped);
  if (!groups) return null;

  // IPv4-mapped IPv6 shares the same bucket as its IPv4 /24.
  if (groups.slice(0, 5).every((group) => group === "0000") && groups[5] === "ffff") {
    const octets = [
      parseInt(groups[6].slice(0, 2), 16),
      parseInt(groups[6].slice(2), 16),
      parseInt(groups[7].slice(0, 2), 16),
      parseInt(groups[7].slice(2), 16),
    ];
    return ipv4NetworkPrefix(octets.join("."));
  }

  return `${groups.slice(0, 4).join(":")}::/64`;
}

function getNetworkKey(request: Request): string | null {
  if (process.env.VERCEL === "1") {
    // Vercel overwrites this header at the edge for direct deployments.
    const forwarded = request.headers.get("x-vercel-forwarded-for");
    const candidate = forwarded?.split(",")[0]?.trim();
    return candidate ? networkPrefix(candidate) : null;
  }

  const hostname = new URL(request.url).hostname.toLowerCase();
  if (hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1") {
    return "local-development";
  }

  // Do not trust caller-supplied forwarding headers on unknown hosts.
  return null;
}

function digest(value: string, purpose: string): string {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("The auth rate-limit key is not configured.");
  }

  const derivedKey = createHmac("sha256", secret)
    .update("legem-ferre/auth-rate-limit/v1")
    .digest();

  return createHmac("sha256", derivedKey)
    .update(`${purpose}\0${value}`)
    .digest("hex");
}

async function consume(key: string, rule: Rule): Promise<{ allowed: boolean; retryAfter: number }> {
  const pool = getPool();

  // Expired identifiers are deleted during auth traffic; only the current
  // fixed-window counters remain, with an indexed TTL for cleanup.
  await pool.query("DELETE FROM auth_rate_limit WHERE expires_at <= now()");

  const result = await pool.query<{ request_count: number; expires_at: Date }>(
    `INSERT INTO auth_rate_limit (bucket_hash, window_started_at, request_count, expires_at)
     VALUES ($1, now(), 1, now() + ($2 * interval '1 second'))
     ON CONFLICT (bucket_hash) DO UPDATE SET
       window_started_at = CASE
         WHEN auth_rate_limit.expires_at <= now() THEN now()
         ELSE auth_rate_limit.window_started_at
       END,
       request_count = CASE
         WHEN auth_rate_limit.expires_at <= now() THEN 1
         ELSE LEAST(auth_rate_limit.request_count + 1, $3)
       END,
       expires_at = CASE
         WHEN auth_rate_limit.expires_at <= now()
           THEN now() + ($2 * interval '1 second')
         ELSE auth_rate_limit.expires_at
       END
     RETURNING request_count, expires_at`,
    [key, rule.windowSeconds, rule.maxRequests + 1],
  );

  const row = result.rows[0];
  const retryAfter = Math.max(1, Math.ceil((row.expires_at.getTime() - Date.now()) / 1000));
  return { allowed: row.request_count <= rule.maxRequests, retryAfter };
}

async function readEmail(request: Request): Promise<string | null | false> {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > BODY_LIMIT_BYTES) return false;
  if (!request.headers.get("content-type")?.includes("application/json")) return null;

  const reader = request.clone().body?.getReader();
  if (!reader) return null;

  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > BODY_LIMIT_BYTES) {
        await reader.cancel().catch(() => undefined);
        return false;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    const parsed: unknown = JSON.parse(new TextDecoder().decode(body));
    if (!parsed || typeof parsed !== "object" || !("email" in parsed)) return null;
    const value = (parsed as { email?: unknown }).email;
    if (typeof value !== "string" || value.length > 320) return null;
    const normalized = value.trim().toLowerCase();
    return normalized.length ? normalized : null;
  } catch {
    return null;
  }
}

function tooManyRequests(retryAfter: number) {
  return Response.json(
    { error: "rate_limited", message: "Too many requests. Please try again later." },
    {
      status: 429,
      headers: {
        "Cache-Control": "no-store",
        "Retry-After": String(retryAfter),
      },
    },
  );
}

export async function enforceAuthRateLimit(request: Request): Promise<Response | null> {
  const network = getNetworkKey(request);
  if (!network) {
    throw new Error("A trusted client network identifier is unavailable.");
  }

  const networkResult = await consume(
    digest(network, "network"),
    { scope: "all-auth-posts", ...NETWORK_RULE },
  );
  if (!networkResult.allowed) return tooManyRequests(networkResult.retryAfter);

  const pathname = new URL(request.url).pathname.replace(/\/+$/, "");
  const entry = EMAIL_RULES.find(({ suffix }) => pathname.endsWith(suffix));
  if (!entry) return null;

  const email = await readEmail(request);
  if (email === false) {
    return Response.json(
      { error: "request_too_large", message: "The account request is too large." },
      { status: 413, headers: { "Cache-Control": "no-store" } },
    );
  }
  if (!email) return null;

  const emailResult = await consume(
    digest(email, `email:${entry.rule.scope}`),
    entry.rule,
  );
  return emailResult.allowed ? null : tooManyRequests(emailResult.retryAfter);
}

export async function enforceProposalWriteRateLimit(
  actorId: string,
  action: "create" | "revise",
): Promise<Response | null> {
  const limits = action === "create"
    ? { scope: "proposal-create", windowSeconds: 60 * 60, maxRequests: 5 }
    : { scope: "proposal-revise", windowSeconds: 60 * 60, maxRequests: 20 };
  const result = await consume(
    digest(actorId, limits.scope),
    limits,
  );
  return result.allowed ? null : tooManyRequests(result.retryAfter);
}

export async function enforceProposalContributionRateLimit(
  actorId: string,
  action: "discussion" | "evidence" | "report",
): Promise<Response | null> {
  const limits = action === "discussion"
    ? { scope: "proposal-discussion", windowSeconds: 60 * 60, maxRequests: 20 }
    : action === "evidence"
      ? { scope: "proposal-evidence", windowSeconds: 60 * 60, maxRequests: 10 }
      : { scope: "discussion-report", windowSeconds: 60 * 60, maxRequests: 10 };
  const result = await consume(digest(actorId, limits.scope), limits);
  return result.allowed ? null : tooManyRequests(result.retryAfter);
}
