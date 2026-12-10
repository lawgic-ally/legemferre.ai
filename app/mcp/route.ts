import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import {
  getPublicProposal,
  getPublicProposalRevisionHistory,
  getPublicProposals,
} from "@/lib/proposal-records";

const readOnlyAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  openWorldHint: false,
};

function createServer() {
  const server = new McpServer({ name: "legem-ferre", version: "0.1.0" });

  server.registerTool(
    "list_proposals",
    {
      description: "List public proposal records. Illustrative records are clearly labeled and are not community activity or adopted standards.",
      inputSchema: z.object({
        category: z.string().trim().max(80).optional(),
        recordKind: z.enum(["illustrative", "community"]).optional(),
        limit: z.number().int().min(1).max(50).default(20),
      }),
      annotations: readOnlyAnnotations,
    },
    async ({ category, recordKind, limit }) => {
      const records = await getPublicProposals();
      const filtered = records
        .filter((record) => !category || record.category.toLowerCase() === category.toLowerCase())
        .filter((record) => !recordKind || record.recordKind === recordKind)
        .sort((left, right) => left.reference < right.reference ? -1 : left.reference > right.reference ? 1 : 0);
      const result = {
        count: filtered.length,
        items: filtered.slice(0, limit).map((record) => ({
          recordKind: record.recordKind,
          reference: record.reference,
          slug: record.slug,
          title: record.title,
          summary: record.summary,
          category: record.category,
          stage: record.stage,
          version: record.version,
          updated: record.updated,
        })),
      };
      return { content: [{ type: "text", text: JSON.stringify(result) }], structuredContent: result };
    },
  );

  server.registerTool(
    "search_proposals",
    {
      description: "Search public proposal records by reference, title, summary, category, problem, or possible direction.",
      inputSchema: z.object({
        query: z.string().trim().min(1).max(160),
        limit: z.number().int().min(1).max(20).default(10),
      }),
      annotations: readOnlyAnnotations,
    },
    async ({ query, limit }) => {
      const normalized = query.toLowerCase();
      const records = await getPublicProposals();
      const matches = records
        .filter((record) => [
          record.reference,
          record.title,
          record.summary,
          record.category,
          record.problem,
          record.direction,
        ].some((value) => value.toLowerCase().includes(normalized)))
        .sort((left, right) => left.reference < right.reference ? -1 : left.reference > right.reference ? 1 : 0);
      const result = {
        query,
        count: matches.length,
        items: matches.slice(0, limit).map((record) => ({
          recordKind: record.recordKind,
          reference: record.reference,
          slug: record.slug,
          title: record.title,
          summary: record.summary,
          category: record.category,
          stage: record.stage,
        })),
      };
      return { content: [{ type: "text", text: JSON.stringify(result) }], structuredContent: result };
    },
  );

  server.registerTool(
    "get_proposal",
    {
      description: "Read a public proposal with its current content, visible discussion, evidence, reviews, and history where available.",
      inputSchema: z.object({ slug: z.string().trim().min(1).max(120) }),
      annotations: readOnlyAnnotations,
    },
    async ({ slug }) => {
      const record = await getPublicProposal(slug);
      if (!record) {
        return {
          isError: true,
          content: [{ type: "text", text: "No public proposal was found for that slug." }],
        };
      }
      return { content: [{ type: "text", text: JSON.stringify(record) }], structuredContent: record };
    },
  );

  server.registerTool(
    "get_revision_history",
    {
      description: "Read stored proposal snapshots in version order, including content and parent hashes. Hashes are not digital signatures.",
      inputSchema: z.object({ slug: z.string().trim().min(1).max(120) }),
      annotations: readOnlyAnnotations,
    },
    async ({ slug }) => {
      const record = await getPublicProposalRevisionHistory(slug);
      if (!record) {
        return {
          isError: true,
          content: [{ type: "text", text: "No public proposal was found for that slug." }],
        };
      }
      const result = { ...record, count: record.revisions.length };\n      return { content: [{ type: "text", text: JSON.stringify(result) }], structuredContent: result };
    },
  );

  return server;
}

const handler = createMcpHandler(createServer, { legacy: "stateless" });

export async function POST(request: Request) {
  const requestUrl = new URL(request.url);
  const host = request.headers.get("host");
  if (host && host.toLowerCase() !== requestUrl.host.toLowerCase()) {
    return new Response("Host does not match request URL.", { status: 403 });
  }

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).origin !== requestUrl.origin) {
        return new Response("Origin is not allowed.", { status: 403 });
      }
    } catch {
      return new Response("Origin is not allowed.", { status: 403 });
    }
  }

  return handler.fetch(request);
}
