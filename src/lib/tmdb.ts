import type {
  CastMember,
  CategoryRow,
  MediaDetails,
  MediaItem,
  MediaType,
  PaginatedResponse,
  VideoResult,
} from "@/types/tmdb";
import {
  FALLBACK_ITEMS,
  getFallbackDetails,
  getFallbackRows,
} from "@/lib/fallback-catalog";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const DEFAULT_IMAGE_BASE =
  process.env.NEXT_PUBLIC_TMDB_IMAGE_BASE_URL || "https://image.tmdb.org/t/p";

export function isTmdbConfigured(): boolean {
  const key = process.env.TMDB_API_KEY;
  return Boolean(key && key !== "your_tmdb_api_key_here" && key.trim().length > 0);
}

export function getImageUrl(
  path: string | null | undefined,
  size: "w300" | "w500" | "w780" | "original" = "w500"
): string | null {
  if (!path) return null;
  if (path.startsWith("data:") || path.startsWith("http") || path.startsWith("/posters/")) {
    return path;
  }
  return `${DEFAULT_IMAGE_BASE}/${size}${path}`;
}

interface RawTmdbItem {
  id: number;
  media_type?: MediaType;
  title?: string;
  name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  vote_count?: number;
  genre_ids?: number[];
  original_language?: string;
  adult?: boolean;
}

function normalizeMediaItem(
  raw: RawTmdbItem,
  fallbackType: MediaType = "movie"
): MediaItem {
  return {
    id: raw.id,
    media_type: raw.media_type ?? fallbackType,
    title: raw.title || raw.name || "Untitled",
    overview: raw.overview || "No synopsis available.",
    poster_path: raw.poster_path ?? null,
    backdrop_path: raw.backdrop_path ?? null,
    release_date: raw.release_date || raw.first_air_date || "",
    vote_average: raw.vote_average ?? 0,
    vote_count: raw.vote_count ?? 0,
    genre_ids: raw.genre_ids ?? [],
    original_language: raw.original_language ?? "en",
    adult: raw.adult,
  };
}

async function tmdbFetch<T>(
  endpoint: string,
  params: Record<string, string | number> = {}
): Promise<T | null> {
  if (!isTmdbConfigured()) return null;

  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
  url.searchParams.set("api_key", process.env.TMDB_API_KEY!);
  url.searchParams.set("language", "en-US");
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, String(v));
  }

  try {
    const res = await fetch(url.toString(), {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchCategory(
  endpoint: string,
  fallbackType: MediaType = "movie",
  params: Record<string, string | number> = {}
): Promise<MediaItem[]> {
  const data = await tmdbFetch<PaginatedResponse<RawTmdbItem>>(endpoint, params);
  if (!data?.results?.length) return [];

  return data.results
    .filter((item) => item.poster_path || item.backdrop_path)
    .map((item) => normalizeMediaItem(item, fallbackType));
}

export async function getCatalogRows(): Promise<{
  featured: MediaItem;
  rows: CategoryRow[];
  usingFallback: boolean;
}> {
  if (!isTmdbConfigured()) {
    const rows = getFallbackRows();
    return {
      featured: rows[0].items[0],
      rows,
      usingFallback: true,
    };
  }

  const [trending, originals, topRated, action, scifi, comedy] =
    await Promise.all([
      fetchCategory("/trending/all/week", "movie"),
      fetchCategory("/discover/tv", "tv", { with_networks: 213 }),
      fetchCategory("/movie/top_rated", "movie"),
      fetchCategory("/discover/movie", "movie", { with_genres: 28 }),
      fetchCategory("/discover/movie", "movie", { with_genres: 878 }),
      fetchCategory("/discover/movie", "movie", { with_genres: 35 }),
    ]);

  const rows: CategoryRow[] = [
    { id: "trending", title: "Trending Now", items: trending },
    { id: "originals", title: "StreamFlix Originals", items: originals },
    { id: "top-rated", title: "Top Rated", items: topRated },
    { id: "action", title: "Action & Thrillers", items: action },
    { id: "scifi", title: "Sci-Fi & Adventure", items: scifi },
    { id: "comedy", title: "Comedies", items: comedy },
  ].filter((row) => row.items.length > 0);

  if (rows.length === 0) {
    const fallbackRows = getFallbackRows();
    return {
      featured: fallbackRows[0].items[0],
      rows: fallbackRows,
      usingFallback: true,
    };
  }

  const heroPool = rows[0].items.filter((m) => m.backdrop_path);
  const featured = heroPool[0] ?? rows[0].items[0];

  return {
    featured,
    rows,
    usingFallback: false,
  };
}

interface RawMediaDetailsResponse extends RawTmdbItem {
  genres?: { id: number; name: string }[];
  runtime?: number;
  number_of_seasons?: number;
  tagline?: string;
  status?: string;
  videos?: { results: VideoResult[] };
  credits?: { cast: CastMember[] };
  similar?: { results: RawTmdbItem[] };
}

export async function getMediaDetails(
  type: MediaType,
  id: number
): Promise<MediaDetails | null> {
  if (!isTmdbConfigured()) {
    return getFallbackDetails(id, type);
  }

  const data = await tmdbFetch<RawMediaDetailsResponse>(`/${type}/${id}`, {
    append_to_response: "videos,credits,similar",
  });

  if (!data) {
    return getFallbackDetails(id, type);
  }

  const videos = data.videos?.results ?? [];
  const trailer =
    videos.find((v) => v.site === "YouTube" && v.type === "Trailer" && v.official) ??
    videos.find((v) => v.site === "YouTube" && v.type === "Trailer") ??
    videos.find((v) => v.site === "YouTube");

  return {
    ...normalizeMediaItem(data, type),
    genres: data.genres ?? [],
    runtime: data.runtime,
    number_of_seasons: data.number_of_seasons,
    tagline: data.tagline,
    status: data.status,
    trailerKey: trailer?.key ?? null,
    cast: (data.credits?.cast ?? []).slice(0, 8),
    similar: (data.similar?.results ?? [])
      .slice(0, 6)
      .map((item) => normalizeMediaItem(item, type)),
  };
}

export async function searchCatalog(query: string): Promise<MediaItem[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  if (!isTmdbConfigured()) {
    const q = trimmed.toLowerCase();
    return FALLBACK_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.overview.toLowerCase().includes(q)
    );
  }

  const data = await tmdbFetch<PaginatedResponse<RawTmdbItem>>("/search/multi", {
    query: trimmed,
    include_adult: "false",
  });

  if (!data?.results) return [];

  return data.results
    .filter(
      (item) =>
        (item.media_type === "movie" || item.media_type === "tv") &&
        (item.poster_path || item.backdrop_path)
    )
    .map((item) => normalizeMediaItem(item));
}
