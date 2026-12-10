import { randomUUID } from "node:crypto";
import { isIP } from "node:net";
import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { readProposalJson } from "@/lib/proposal-write";
import { getVerifiedContributor } from "@/lib/security/contribution-auth";
import { enforceProposalContributionRateLimit } from "@/lib/security/auth-rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const noStore = { "Cache-Control": "no-store" };
const evidenceTypes = new Set(["research", "law", "standard", "technical", "incident", "other"]);

function readText(value: unknown, min: number, max: number): string | null {
  if (typeof value !== "string") return null;
  const text = value.normalize("NFKC").replace(/\r\n?/g, "\n").trim();
  return text.length >= min && text.length <= max ? text : null;
}

function readOptionalText(value: unknown, max: number): string | null | undefined {
  if (value === undefined || value === null || value === "") return null;
  return readText(value, 1, max) ?? undefined;
}

function readPublicationDate(value: unknown): string | null | undefined {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return undefined;
  return value;
}

function readHttpsUrl(value: unknown): string | null {
  const text = readText(value, 12, 2048);
  if (!text) return null;
  try {
    const url = new URL(text);
    const hostname = url.hostname.toLowerCase().replace(/^\\[|\\]$/g, "").replace(/\\.$/, "");
    const localHostname = hostname === "localhost" || hostname.endsWith(".localhost")
      || hostname.endsWith(".local") || hostname.endsWith(".internal");
    if (url.protocol !== "https:" || !hostname || url.username || url.password
        || url.port || localHostname || isIP(hostname) !== 0) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const contributor = await getVerifiedContributor(request);
  if (!contributor.ok) return contributor.response;

  try {
    const limited = await enforceProposalContributionRateLimit(contributor.actorId, "evidence");
    if (limited) return limited;
  } catch {
    return NextResponse.json({ error: "security_controls_unavailable" }, { status: 503, headers: noStore });
  }

  const body = await readProposalJson(request);
  if (!body.ok) {
    return NextResponse.json({ error: "invalid_request", message: body.message }, { status: body.status, headers: noStore });
  }
  if (!body.value || typeof body.value !== "object" || Array.isArray(body.value)) {
    return NextResponse.json({ error: "invalid_evidence" }, { status: 400, headers: noStore });
  }

  const input = body.value as Record<string, unknown>;
  const title = readText(input.title, 3, 200);
  const sourceUrl = readHttpsUrl(input.sourceUrl);
  const publisher = readOptionalText(input.publisher, 160);
  const evidenceType = typeof input.evidenceType === "string" && evidenceTypes.has(input.evidenceType)
    ? input.evidenceType
    : null;
  const claimSupported = readText(input.claimSupported, 10, 2500);
  const limitations = readOptionalText(input.limitations, 2000);
  const publicationDate = readPublicationDate(input.publicationDate);

  if (!title || !sourceUrl || publisher === undefined || !evidenceType || !claimSupported
      || limitations === undefined || publicationDate === undefined) {
    return NextResponse.json(
      { error: "invalid_evidence", message: "Check the title, secure source URL, evidence type, supported claim, and optional field limits." },
      { status: 400, headers: noStore },
    );
  }

  const { slug } = await params;
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const proposal = await client.query<{ id: string }>(
      "SELECT id FROM proposal WHERE slug = $1 AND record_kind = 'community' FOR UPDATE",
      [slug],
    );
    if (!proposal.rows[0]) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "proposal_not_found" }, { status: 404, headers: noStore });
    }

    const revision = await client.query<{ id: string }>(
      `SELECT id FROM proposal_revision
       WHERE proposal_id = $1
       ORDER BY version DESC
       LIMIT 1`,
      [proposal.rows[0].id],
    );
    if (!revision.rows[0]) throw new Error("Proposal has no revision.");

    const evidenceId = randomUUID();
    await client.query(
      `INSERT INTO proposal_evidence
         (id, proposal_id, revision_id, title, source_url, publisher,
          publication_date, evidence_type, claim_supported, limitations, added_by_actor_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7::date::timestamptz, $8, $9, $10, $11)`,
      [
        evidenceId,
        proposal.rows[0].id,
        revision.rows[0].id,
        title,
        sourceUrl,
        publisher,
        publicationDate,
        evidenceType,
        claimSupported,
        limitations,
        contributor.actorId,
      ],
    );
    await client.query("COMMIT");

    return NextResponse.json(
      { apiVersion: "1", status: "community_submitted", evidenceId },
      { status: 201, headers: noStore },
    );
  } catch {
    await client.query("ROLLBACK").catch(() => undefined);
    return NextResponse.json({ error: "evidence_submission_unavailable" }, { status: 503, headers: noStore });
  } finally {
    client.release();
  }
}
