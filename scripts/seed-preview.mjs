import { createHash } from "node:crypto";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;
const sourceUrl = process.env.PREVIEW_SEED_SOURCE_URL;
const confirmation = process.env.PREVIEW_SEED_CONFIRM;

if (confirmation !== "seed-illustrative-records") {
  throw new Error(
    "Set PREVIEW_SEED_CONFIRM=seed-illustrative-records to confirm this preview-only seed operation.",
  );
}
if (!databaseUrl) throw new Error("DATABASE_URL is required.");
if (!sourceUrl) throw new Error("PREVIEW_SEED_SOURCE_URL is required.");
const parsedSourceUrl = new URL(sourceUrl);
if (parsedSourceUrl.protocol !== "https:") {
  throw new Error("PREVIEW_SEED_SOURCE_URL must use HTTPS.");
}

function canonicalize(value) {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canonicalize(value[key])]),
    );
  }
  return value;
}

const response = await fetch(sourceUrl, { headers: { accept: "application/json" } });
if (!response.ok) throw new Error(`Seed source returned HTTP ${response.status}.`);
const payload = await response.json();
if (payload.apiVersion !== "1" && payload.apiVersion !== 1) {
  throw new Error("Seed source must be the version 1 public proposals API.");
}
if (!Array.isArray(payload.items) || payload.items.length === 0 || payload.items.length > 50) {
  throw new Error("Seed source must return between 1 and 50 proposal records.");
}
const references = new Set(payload.items.map((item) => item.reference));
const slugs = new Set(payload.items.map((item) => item.slug));
if (references.size !== payload.items.length || slugs.size !== payload.items.length) {
  throw new Error("Seed source contains duplicate proposal references or slugs.");
}
if (payload.items.some((item) =>
  !item.reference || !item.slug || !item.title || !item.summary || !item.problem ||
  !item.direction || !Array.isArray(item.requirements) ||
  item.requirements.some((requirement) => typeof requirement !== "string") ||
  !Array.isArray(item.questions)
)) {
  throw new Error("Seed source contains an incomplete proposal record.");
}
if (payload.items.some((item) => item.recordKind !== "illustrative")) {
  throw new Error("Refusing to seed records that are not all labeled illustrative.");
}

const pool = new Pool({ connectionString: databaseUrl, max: 1 });
const client = await pool.connect();

try {
  await client.query("BEGIN");
  const existing = await client.query("SELECT count(*)::int AS count FROM proposal");
  if (existing.rows[0].count !== 0) {
    throw new Error("Refusing to seed: target database already contains proposal records.");
  }

  for (const item of payload.items) {
    const proposalId = `illustrative:${item.reference}`;
    const revisionId = `illustrative-revision:${item.reference}:1`;
    const content = {
      problem: item.problem,
      scope: item.scope ?? "",
      principle: item.direction,
      requirements: item.requirements.map((text, index) => ({
        key: `requirement-${String(index + 1).padStart(3, "0")}`,
        text,
      })),
      implementationGuidance: null,
      knownLimitations: item.limitations ?? [],
      openQuestions: item.questions ?? [],
    };
    const hashInput = canonicalize({
      title: item.title,
      summary: item.summary,
      category: item.category,
      content,
    });
    const contentHash = createHash("sha256")
      .update(JSON.stringify(hashInput), "utf8")
      .digest("hex");

    await client.query(
      `INSERT INTO proposal
        (id, reference, slug, creator_actor_id, creator_kind, record_kind)
       VALUES ($1, $2, $3, $4, 'illustrative', 'illustrative')`,
      [proposalId, item.reference, item.slug, "illustrative-seed"],
    );
    await client.query(
      `INSERT INTO proposal_revision
        (id, proposal_id, version, title, summary, category, content,
         change_summary, author_actor_id, author_kind, content_hash,
         canonicalization_version)
       VALUES ($1, $2, 1, $3, $4, $5, $6::jsonb, $7, $8,
         'illustrative', $9, 1)`,
      [
        revisionId,
        proposalId,
        item.title,
        item.summary,
        item.category,
        JSON.stringify(content),
        "Illustrative prototype seed; not submitted by a participant.",
        "illustrative-seed",
        contentHash,
      ],
    );
  }

  await client.query("COMMIT");
  console.log(`Seeded ${payload.items.length} illustrative proposal records.`);
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}
