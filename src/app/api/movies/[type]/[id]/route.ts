import { NextRequest, NextResponse } from "next/server";
import { getMediaDetails } from "@/lib/tmdb";
import type { MediaType } from "@/types/tmdb";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ type: string; id: string }> }
) {
  const { type, id } = await context.params;

  if (type !== "movie" && type !== "tv") {
    return NextResponse.json(
      { error: "Invalid media type. Expected 'movie' or 'tv'." },
      { status: 400 }
    );
  }

  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return NextResponse.json({ error: "Invalid media ID." }, { status: 400 });
  }

  const details = await getMediaDetails(type as MediaType, numericId);
  if (!details) {
    return NextResponse.json({ error: "Media not found." }, { status: 404 });
  }

  return NextResponse.json(details);
}
