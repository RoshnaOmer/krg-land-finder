import { NextRequest, NextResponse } from "next/server";
import { searchRecords } from "@/lib/search";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const q = searchParams.get("q") ?? "";
  const governorate = searchParams.get("governorate") ?? "";
  const sourceId = searchParams.get("source") ?? "";
  const limitParam = Number(searchParams.get("limit") ?? "50");

  if (q.trim().length < 2) {
    return NextResponse.json({
      results: [],
      totalMatches: 0,
      normalizedQuery: "",
      tookMs: 0,
    });
  }

  try {
    const data = searchRecords({
      query: q,
      governorate: governorate || undefined,
      sourceId: sourceId || undefined,
      limit: Number.isFinite(limitParam) ? limitParam : 50,
    });
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (err) {
    console.error("Search error:", err);
    return NextResponse.json(
      { error: "Search index unavailable" },
      { status: 500 }
    );
  }
}
