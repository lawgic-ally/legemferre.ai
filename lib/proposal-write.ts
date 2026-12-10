import { createHash } from "node:crypto";
import type { ProposalRevisionContent, ProposalRequirement } from "@/lib/db/proposal-schema";

export type ProposalWriteInput = {
  title: string;
  summary: string;
  category: string;
  changeSummary: string | null;
  content: ProposalRevisionContent;
};

export type ProposalInputResult =
  | { ok: true; value: ProposalWriteInput }
  | { ok: false; message: string };

export const MAX_PROPOSAL_BODY_BYTES = 24 * 1024;

function cleanText(value: unknown, min: number, max: number): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.normalize("NFKC").replace(/\r\n?/g, "\n").trim();
  if (normalized.length < min || normalized.length > max) return null;
  return normalized;
}

function textList(value: unknown, maxItems: number, maxLength: number): string[] | null {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > maxItems) return null;
  const values: string[] = [];
  for (const item of value) {
    const normalized = cleanText(item, 1, maxLength);
    if (!normalized) return null;
    values.push(normalized);
  }
  return values;
}

function requirementsList(value: unknown): ProposalRequirement[] | null {
  if (!Array.isArray(value) || value.length < 1 || value.length > 12) return null;
  const values: ProposalRequirement[] = [];
  for (const [index, item] of value.entries()) {
    if (typeof item === "string") {
      const text = cleanText(item, 8, 1200);
      if (!text) return null;
      values.push({ key: `requirement-${String(index + 1).padStart(3, "0")}`, text });
      continue;
    }
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const record = item as Record<string, unknown>;
    const text = cleanText(record.text, 8, 1200);
    const rationale = record.rationale === undefined
      ? undefined
      : cleanText(record.rationale, 1, 1200);
    const suppliedKey = record.key === undefined
      ? `requirement-${index + 1}`
      : cleanText(record.key, 1, 80);
    if (!text || !suppliedKey || (record.rationale !== undefined && !rationale)) return null;
    values.push({ key: suppliedKey, text, ...(rationale ? { rationale } : {}) });
  }
  return values;
}

export function parseProposalInput(value: unknown): ProposalInputResult {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, message: "Send a JSON object with the proposal fields." };
  }

  const record = value as Record<string, unknown>;
  const content = record.content;
  if (!content || typeof content !== "object" || Array.isArray(content)) {
    return { ok: false, message: "Proposal content is missing or invalid." };
  }
  const fields = content as Record<string, unknown>;
  const title = cleanText(record.title, 8, 120);
  const summary = cleanText(record.summary, 20, 600);
  const category = cleanText(record.category, 2, 80);
  const problem = cleanText(fields.problem, 20, 6000);
  const scope = cleanText(fields.scope, 1, 4000);
  const principle = cleanText(fields.principle, 20, 6000);
  const requirements = requirementsList(fields.requirements);
  const knownLimitations = textList(fields.knownLimitations, 20, 1500);
  const openQuestions = textList(fields.openQuestions, 20, 1500);
  const implementationGuidance = fields.implementationGuidance === undefined
    || fields.implementationGuidance === null
    || fields.implementationGuidance === ""
    ? null
    : cleanText(fields.implementationGuidance, 1, 6000);
  const changeSummary = record.changeSummary === undefined
    || record.changeSummary === null
    || record.changeSummary === ""
    ? null
    : cleanText(record.changeSummary, 3, 500);

  if (!title || !summary || !category || !problem || !scope || !principle
      || !requirements || !knownLimitations || !openQuestions
      || (fields.implementationGuidance != null && fields.implementationGuidance !== "" && !implementationGuidance)
      || (record.changeSummary != null && record.changeSummary !== "" && !changeSummary)) {
    return {
      ok: false,
      message: "Check that the title, summary, category, problem, scope, principle, requirements, and optional fields meet their length and item limits.",
    };
  }

  return {
    ok: true,
    value: {
      title,
      summary,
      category,
      changeSummary,
      content: {
        problem,
        scope,
        principle,
        requirements,
        implementationGuidance,
        knownLimitations,
        openQuestions,
      },
    },
  };
}

function canonicalize(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(",")}]`;
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right));
    return `{${entries.map(([key, item]) => `${JSON.stringify(key)}:${canonicalize(item)}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

export function hashProposalRevision(input: ProposalWriteInput): string {
  const canonical = canonicalize({
    title: input.title,
    summary: input.summary,
    category: input.category,
    content: input.content,
  });
  return createHash("sha256").update(canonical).digest("hex");
}

export function proposalSlug(title: string, suffix: string): string {
  const base = title.normalize("NFKD")
    .replace(/\\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72)
    .replace(/-+$/g, "");
  return `${base || "proposal"}-${suffix.slice(0, 8).toLowerCase()}`;
}

export async function readProposalJson(
  request: Request,
): Promise<{ ok: true; value: unknown } | { ok: false; status: number; message: string }> {
  if (request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() !== "application/json") {
    return { ok: false, status: 415, message: "Use application/json." };
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(declaredLength) && declaredLength > MAX_PROPOSAL_BODY_BYTES) {
    return { ok: false, status: 413, message: "The proposal request is too large." };
  }

  const reader = request.body?.getReader();
  if (!reader) return { ok: false, status: 400, message: "The request body is empty." };

  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_PROPOSAL_BODY_BYTES) {
        await reader.cancel().catch(() => undefined);
        return { ok: false, status: 413, message: "The proposal request is too large." };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, status: 400, message: "The request body could not be read." };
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
    return { ok: true, value: JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(body)) };
  } catch {
    return { ok: false, status: 400, message: "The request body is not valid JSON." };
  }
}
