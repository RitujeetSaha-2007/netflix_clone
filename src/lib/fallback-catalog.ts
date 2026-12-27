import type { CategoryRow, Genre, MediaDetails, MediaItem, MediaType } from "@/types/tmdb";

export const TMDB_GENRES: Genre[] = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" },
  { id: 14, name: "Fantasy" },
  { id: 27, name: "Horror" },
  { id: 9648, name: "Mystery" },
  { id: 878, name: "Sci-Fi" },
  { id: 53, name: "Thriller" },
];

function makeSvgArtwork(
  title: string,
  accentA: string,
  accentB: string,
  width: number,
  height: number
): string {
  const safeTitle = title
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${accentA}"/>
        <stop offset="55%" stop-color="#141414"/>
        <stop offset="100%" stop-color="${accentB}"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#g)"/>
    <circle cx="${Math.round(width * 0.78)}" cy="${Math.round(height * 0.22)}" r="${Math.round(width * 0.22)}" fill="${accentB}" fill-opacity="0.16"/>
    <text x="${Math.round(width * 0.08)}" y="${Math.round(height * 0.84)}" fill="#ffffff" font-family="Arial, sans-serif" font-weight="800" font-size="${Math.round(width * 0.075)}">${safeTitle}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

interface SeedEntry {
  id: number;
  media_type: MediaType;
  title: string;
  overview: string;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
  accentA: string;
  accentB: string;
  trailerKey: string;
}

const SEED_CATALOG: SeedEntry[] = [
  {
    id: 9001,
    media_type: "tv",
    title: "Shadow Protocol",
    overview:
      "When a rogue intelligence satellite goes dark over the North Atlantic, a disavowed systems architect has 48 hours to stop an automated cyber-strike.",
    release_date: "2025-11-14",
    vote_average: 8.7,
    genre_ids: [53, 878, 28],
    accentA: "#3b0a12",
    accentB: "#e50914",
    trailerKey: "dQw4w9WgXcQ",
  },
  {
    id: 9002,
    media_type: "movie",
    title: "Neon Meridian",
    overview:
      "In a rain-soaked megacity powered by orbital solar arrays, a courier discovers a memory drive containing the blueprint to shut down the grid.",
    release_date: "2025-08-22",
    vote_average: 8.4,
    genre_ids: [878, 28, 12],
    accentA: "#0b2239",
    accentB: "#1f6feb",
    trailerKey: "dQw4w9WgXcQ",
  },
  {
    id: 9003,
    media_type: "tv",
    title: "The Obsidian Crown",
    overview:
      "Three rival coastal dynasties battle for control of the last deep-sea trade route as winter storms cut off the capital.",
    release_date: "2024-10-03",
    vote_average: 8.9,
    genre_ids: [18, 14, 9648],
    accentA: "#2b1b0e",
    accentB: "#b45309",
    trailerKey: "dQw4w9WgXcQ",
  },
  {
    id: 9004,
    media_type: "movie",
    title: "Zero Hour Express",
    overview:
      "A high-speed transcontinental train becomes a locked-room puzzle when an anonymous passenger threatens to detonate the cargo car at dawn.",
    release_date: "2025-04-18",
    vote_average: 8.1,
    genre_ids: [28, 53, 80],
    accentA: "#2c0d0d",
    accentB: "#dc2626",
    trailerKey: "dQw4w9WgXcQ",
  },
  {
    id: 9005,
    media_type: "movie",
    title: "Late Night in Lisbon",
    overview:
      "Two burnt-out musicians miss the last ferry and spend one unforgettable night crashing weddings, rooftop concerts, and underground jazz clubs.",
    release_date: "2024-06-11",
    vote_average: 7.9,
    genre_ids: [35, 18],
    accentA: "#1e293b",
    accentB: "#f59e0b",
    trailerKey: "dQw4w9WgXcQ",
  },
  {
    id: 9006,
    media_type: "tv",
    title: "Signal 44",
    overview:
      "An Arctic research station picks up a repeating radio sequence from 1974—and realizes the broadcast is coming from beneath the ice sheet.",
    release_date: "2025-01-29",
    vote_average: 8.5,
    genre_ids: [9648, 878, 27],
    accentA: "#082f49",
    accentB: "#06b6d4",
    trailerKey: "dQw4w9WgXcQ",
  },
  {
    id: 9007,
    media_type: "movie",
    title: "Paper Empire",
    overview:
      "A small-town investigative reporter uncovers a billion-dollar shell company hidden inside local municipal bond filings.",
    release_date: "2024-09-05",
    vote_average: 8.2,
    genre_ids: [80, 18, 53],
    accentA: "#1f2937",
    accentB: "#10b981",
    trailerKey: "dQw4w9WgXcQ",
  },
  {
    id: 9008,
    media_type: "movie",
    title: "Orbiting Home",
    overview:
      "An intimate documentary following the engineers, flight surgeons, and families behind a 400-day deep-space endurance simulation.",
    release_date: "2025-03-12",
    vote_average: 8.6,
    genre_ids: [99, 878],
    accentA: "#111827",
    accentB: "#38bdf8",
    trailerKey: "dQw4w9WgXcQ",
  },
  {
    id: 9009,
    media_type: "tv",
    title: "Roommates & Alibis",
    overview:
      "Four cash-strapped grad students accidentally rent an apartment that used to be a secret mob safe house—and the old tenants want their floorboards back.",
    release_date: "2025-02-07",
    vote_average: 7.8,
    genre_ids: [35, 80],
    accentA: "#2e1065",
    accentB: "#ec4899",
    trailerKey: "dQw4w9WgXcQ",
  },
  {
    id: 9010,
    media_type: "movie",
    title: "Crimson Tideway",
    overview:
      "A retired salvage diver is pulled back into the abyss to recover a sunken research vessel before an approaching hurricane hits.",
    release_date: "2024-12-19",
    vote_average: 8.0,
    genre_ids: [28, 12, 53],
    accentA: "#0f172a",
    accentB: "#ef4444",
    trailerKey: "dQw4w9WgXcQ",
  },
];

export const FALLBACK_ITEMS: MediaItem[] = SEED_CATALOG.map((item) => ({
  id: item.id,
  media_type: item.media_type,
  title: item.title,
  overview: item.overview,
  poster_path: makeSvgArtwork(item.title, item.accentA, item.accentB, 500, 750),
  backdrop_path: makeSvgArtwork(item.title, item.accentA, item.accentB, 1280, 720),
  release_date: item.release_date,
  vote_average: item.vote_average,
  vote_count: 1420 + (item.id % 500),
  genre_ids: item.genre_ids,
  original_language: "en",
}));

export function getFallbackRows(): CategoryRow[] {
  return [
    {
      id: "trending",
      title: "Trending Now",
      items: FALLBACK_ITEMS.slice(0, 8),
    },
    {
      id: "originals",
      title: "StreamFlix Originals",
      items: FALLBACK_ITEMS.filter((m) => m.media_type === "tv").concat(
        FALLBACK_ITEMS.slice(0, 4)
      ),
    },
    {
      id: "top-rated",
      title: "Top Rated",
      items: [...FALLBACK_ITEMS].sort((a, b) => b.vote_average - a.vote_average),
    },
    {
      id: "action",
      title: "Action & Thrillers",
      items: FALLBACK_ITEMS.filter(
        (m) => m.genre_ids.includes(28) || m.genre_ids.includes(53)
      ),
    },
    {
      id: "scifi",
      title: "Sci-Fi & Mystery",
      items: FALLBACK_ITEMS.filter(
        (m) => m.genre_ids.includes(878) || m.genre_ids.includes(9648)
      ),
    },
    {
      id: "comedy",
      title: "Comedies & Drama",
      items: FALLBACK_ITEMS.filter(
        (m) => m.genre_ids.includes(35) || m.genre_ids.includes(18)
      ),
    },
  ];
}

export function getFallbackDetails(
  id: number,
  type: MediaType
): MediaDetails | null {
  const found =
    FALLBACK_ITEMS.find((item) => item.id === id && item.media_type === type) ??
    FALLBACK_ITEMS.find((item) => item.id === id) ??
    FALLBACK_ITEMS[0];

  if (!found) return null;

  const seed = SEED_CATALOG.find((s) => s.id === found.id);
  const genres = found.genre_ids
    .map((gid) => TMDB_GENRES.find((g) => g.id === gid))
    .filter((g): g is Genre => Boolean(g));

  return {
    ...found,
    genres,
    runtime: found.media_type === "movie" ? 124 : undefined,
    number_of_seasons: found.media_type === "tv" ? 2 : undefined,
    tagline: "Every signal leaves a trace.",
    status: "Released",
    trailerKey: seed?.trailerKey ?? null,
    cast: [
      { id: 1, name: "Elena Vance", character: "Maya Lin", profile_path: null },
      { id: 2, name: "Marcus Thorne", character: "Director Hale", profile_path: null },
      { id: 3, name: "Sora Takahashi", character: "Kaito Ren", profile_path: null },
      { id: 4, name: "Liam O'Connor", character: "Agent Brooks", profile_path: null },
    ],
    similar: FALLBACK_ITEMS.filter((item) => item.id !== found.id).slice(0, 6),
  };
}
