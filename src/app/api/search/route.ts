import { NextRequest, NextResponse } from "next/server";
import { searchRecords, type SortMode } from "@/lib/search";

export const runtime = "nodejs";

const VALID_SORTS = new Set<SortMode>(["relevance", "alpha", "location", "phase"]);

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const q = searchParams.get("q") ?? "";
  const governorate = searchParams.get("governorate") ?? "";
  const municipality = searchParams.get("municipality") ?? "";
  const sourceId = searchParams.get("source") ?? "";
  const sectorsParam = searchParams.get("sectors") ?? "";
  const sortParam = (searchParams.get("sort") ?? "relevance") as SortMode;
  const limitParam = Number(searchParams.get("limit") ?? "60");

  if (q.trim().length < 2) {
    return NextResponse.json({
      results: [],
      totalMatches: 0,
      normalizedQuery: "",
      tookMs: 0,
    });
  }

  const sectors = sectorsParam
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  try {
    const data = searchRecords({
      query: q,
      governorate: governorate || undefined,
      municipality: municipality || undefined,
      sourceId: sourceId || undefined,
      sectors: sectors.length > 0 ? sectors : undefined,
      sort: VALID_SORTS.has(sortParam) ? sortParam : "relevance",
      limit: Number.isFinite(limitParam) ? limitParam : 60,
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
