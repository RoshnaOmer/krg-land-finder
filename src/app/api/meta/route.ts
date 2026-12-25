import { NextResponse } from "next/server";
import { loadData } from "@/lib/search";

export const runtime = "nodejs";

export async function GET() {
  try {
    const { sources, stats } = loadData();
    return NextResponse.json(
      { sources, stats },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  } catch (err) {
    console.error("Meta error:", err);
    return NextResponse.json(
      { error: "Metadata unavailable" },
      { status: 500 }
    );
  }
}
