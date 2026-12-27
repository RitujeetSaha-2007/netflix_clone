export type MediaType = "movie" | "tv";

export interface Genre {
  id: number;
  name: string;
}

export interface MediaItem {
  id: number;
  media_type: MediaType;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  original_language: string;
  adult?: boolean;
}

export interface VideoResult {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface MediaDetails extends MediaItem {
  genres: Genre[];
  runtime?: number;
  number_of_seasons?: number;
  tagline?: string;
  status?: string;
  trailerKey: string | null;
  cast: CastMember[];
  similar: MediaItem[];
}

export interface CategoryRow {
  id: string;
  title: string;
  items: MediaItem[];
}

export interface PaginatedResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}
