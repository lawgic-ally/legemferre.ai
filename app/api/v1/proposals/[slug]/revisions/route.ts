import { NextResponse } from "next/server";
import { getPublicProposalRevisionHistory } from "@/lib/proposal-records";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const record = await getPublicProposalRevisionHistory(slug);

  if (!record) {
    return NextResponse.json(
      {
        apiVersion: "1",
        error: {
          code: "PROPOSAL_NOT_FOUND",
          message: "No public proposal was found for this slug.",
        },
      },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    {
      apiVersion: "1",
      generatedAt: new Date().toISOString(),
      ...record,
      count: record.revisions.length,
    },
    { headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" } },
  );
}
