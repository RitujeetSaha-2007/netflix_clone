import { NextRequest, NextResponse } from "next/server";
import { searchCatalog } from "@/lib/tmdb";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q") ?? "";

  if (!query.trim()) {
    return NextResponse.json({ results: [] });
  }

  const results = await searchCatalog(query);
  return NextResponse.json({ results });
}
