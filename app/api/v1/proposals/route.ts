import { NextResponse } from "next/server";
import { getPublicProposals } from "@/lib/proposal-records";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const items = await getPublicProposals();

  return NextResponse.json(
    {
      apiVersion: "1",
      generatedAt: new Date().toISOString(),
      count: items.length,
      items,
    },
    {
      headers: {
        "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
      },
    },
  );
}
