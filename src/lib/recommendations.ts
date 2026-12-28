import type { MediaItem } from "@/types/tmdb";

export function getBecauseYouWatched(
  seedItem: MediaItem,
  allItems: MediaItem[],
  limit = 8
): MediaItem[] {
  const seedGenres = new Set(seedItem.genre_ids);
  const seen = new Set<string>();
  const uniqueCandidates: MediaItem[] = [];

  for (const item of allItems) {
    const key = `${item.media_type}-${item.id}`;
    if (
      (item.id === seedItem.id && item.media_type === seedItem.media_type) ||
      seen.has(key)
    ) {
      continue;
    }
    seen.add(key);
    uniqueCandidates.push(item);
  }

  return uniqueCandidates
    .map((candidate) => {
      const overlap = candidate.genre_ids.filter((g) =>
        seedGenres.has(g)
      ).length;
      const typeBonus = candidate.media_type === seedItem.media_type ? 0.5 : 0;
      const score = overlap * 2 + typeBonus + candidate.vote_average * 0.1;
      return { candidate, score, overlap };
    })
    .filter((entry) => entry.overlap > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.candidate);
}
