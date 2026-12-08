import { NextResponse } from "next/server";
import { getPublicProposal } from "@/lib/proposal-records";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const item = await getPublicProposal(slug);

  if (!item) {
    return NextResponse.json(
      {
        apiVersion: "1",
        error: {
          code: "PROPOSAL_NOT_FOUND",
          message: "No public proposal was found for this slug.",
        },
      },
      {
        status: 404,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  return NextResponse.json(
    {
      apiVersion: "1",
      generatedAt: new Date().toISOString(),
      item,
    },
    {
      headers: {
        "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
      },
    },
  );
}
