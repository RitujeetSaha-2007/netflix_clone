import type { MediaItem } from "./tmdb";

export interface UserProfile {
  id: string;
  name: string;
  avatarGradient: string;
  isKids: boolean;
}

export interface ContinueWatchingItem {
  item: MediaItem;
  watchedAt: number;
  progressPercent: number;
}

export interface ProfileState {
  myList: MediaItem[];
  continueWatching: ContinueWatchingItem[];
}
