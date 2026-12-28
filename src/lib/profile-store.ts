import type { MediaItem } from "@/types/tmdb";
import type {
  ContinueWatchingItem,
  ProfileState,
  UserProfile,
} from "@/types/profile";

const PROFILES_KEY = "streamflix_profiles_v1";
const ACTIVE_PROFILE_KEY = "streamflix_active_profile_v1";
const PROFILE_DATA_PREFIX = "streamflix_profile_data_v1_";

export const AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #e50914 0%, #991b1b 100%)",
  "linear-gradient(135deg, #2563eb 0%, #1e3a8a 100%)",
  "linear-gradient(135deg, #059669 0%, #064e3b 100%)",
  "linear-gradient(135deg, #d97706 0%, #78350f 100%)",
  "linear-gradient(135deg, #db2777 0%, #831843 100%)",
];

export const DEFAULT_PROFILES: UserProfile[] = [
  {
    id: "profile-main",
    name: "Ritujeet",
    avatarGradient: AVATAR_GRADIENTS[0],
    isKids: false,
  },
  {
    id: "profile-guest",
    name: "Guest",
    avatarGradient: AVATAR_GRADIENTS[1],
    isKids: false,
  },
  {
    id: "profile-kids",
    name: "Kids",
    avatarGradient: AVATAR_GRADIENTS[2],
    isKids: true,
  },
];

const EMPTY_STATE: ProfileState = {
  myList: [],
  continueWatching: [],
};

export function loadProfiles(): UserProfile[] {
  if (typeof window === "undefined") return DEFAULT_PROFILES;
  try {
    const raw = window.localStorage.getItem(PROFILES_KEY);
    if (!raw) return DEFAULT_PROFILES;
    const parsed = JSON.parse(raw) as UserProfile[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PROFILES;
  } catch {
    return DEFAULT_PROFILES;
  }
}

export function saveProfiles(profiles: UserProfile[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadActiveProfileId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(ACTIVE_PROFILE_KEY);
  } catch {
    return null;
  }
}

export function saveActiveProfileId(profileId: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (profileId) {
      window.localStorage.setItem(ACTIVE_PROFILE_KEY, profileId);
    } else {
      window.localStorage.removeItem(ACTIVE_PROFILE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadProfileState(profileId: string): ProfileState {
  if (typeof window === "undefined") return EMPTY_STATE;
  try {
    const raw = window.localStorage.getItem(`${PROFILE_DATA_PREFIX}${profileId}`);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<ProfileState>;
    return {
      myList: Array.isArray(parsed.myList) ? parsed.myList : [],
      continueWatching: Array.isArray(parsed.continueWatching)
        ? parsed.continueWatching
        : [],
    };
  } catch {
    return EMPTY_STATE;
  }
}

export function saveProfileState(profileId: string, state: ProfileState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `${PROFILE_DATA_PREFIX}${profileId}`,
      JSON.stringify(state)
    );
  } catch {
    // Ignore storage errors
  }
}

export function upsertContinueWatching(
  list: ContinueWatchingItem[],
  item: MediaItem
): ContinueWatchingItem[] {
  const existing = list.find(
    (entry) => entry.item.id === item.id && entry.item.media_type === item.media_type
  );
  const nextProgress = existing
    ? Math.min(95, existing.progressPercent + 18)
    : 22;

  const updated: ContinueWatchingItem = {
    item,
    watchedAt: Date.now(),
    progressPercent: nextProgress,
  };

  const filtered = list.filter(
    (entry) =>
      !(entry.item.id === item.id && entry.item.media_type === item.media_type)
  );

  return [updated, ...filtered].slice(0, 12);
}
