"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { CategoryRow as CategoryRowType, MediaItem } from "@/types/tmdb";
import type { ProfileState, UserProfile } from "@/types/profile";
import {
  DEFAULT_PROFILES,
  loadActiveProfileId,
  loadProfileState,
  loadProfiles,
  saveActiveProfileId,
  saveProfileState,
  saveProfiles,
  upsertContinueWatching,
} from "@/lib/profile-store";
import { getBecauseYouWatched } from "@/lib/recommendations";
import { getImageUrl } from "@/lib/tmdb";
import Navbar, { type NavFilter } from "./Navbar";
import HeroBillboard from "./HeroBillboard";
import CategoryRow from "./CategoryRow";
import MovieCard from "./MovieCard";
import DetailModal from "./DetailModal";
import TrailerModal from "./TrailerModal";
import ProfileGate from "./ProfileGate";
import FilterBar from "./FilterBar";
import CommandPalette from "./CommandPalette";
import styles from "./BrowseView.module.css";

interface BrowseViewProps {
  featured: MediaItem;
  rows: CategoryRowType[];
  usingFallback: boolean;
}

const subscribeNoop = () => () => {};
const KIDS_BLOCKED_GENRES = new Set([27, 80]);

function isKidFriendly(item: MediaItem): boolean {
  if (item.adult) return false;
  return !item.genre_ids.some((g) => KIDS_BLOCKED_GENRES.has(g));
}

export default function BrowseView({
  featured,
  rows,
  usingFallback,
}: BrowseViewProps) {
  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  const [profiles, setProfiles] = useState<UserProfile[]>(() => loadProfiles());
  const [activeProfileId, setActiveProfileId] = useState<string | null>(() =>
    loadActiveProfileId()
  );
  const [profileState, setProfileState] = useState<ProfileState>(() => {
    const id = loadActiveProfileId();
    return id ? loadProfileState(id) : { myList: [], continueWatching: [] };
  });

  const [activeFilter, setActiveFilter] = useState<NavFilter>("all");
  const [selectedGenreId, setSelectedGenreId] = useState<number | null>(null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<MediaItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [detailItem, setDetailItem] = useState<MediaItem | null>(null);
  const [hoveredItem, setHoveredItem] = useState<MediaItem | null>(null);
  const [trailerState, setTrailerState] = useState<{
    item: MediaItem;
    trailerKey?: string | null;
  } | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) ?? null,
    [profiles, activeProfileId]
  );

  const handleSelectProfile = (profile: UserProfile) => {
    setActiveProfileId(profile.id);
    saveActiveProfileId(profile.id);
    setProfileState(loadProfileState(profile.id));
    setActiveFilter("all");
    setSearchQuery("");
  };

  const handleAddProfile = (
    name: string,
    avatarGradient: string,
    isKids: boolean
  ) => {
    const created: UserProfile = {
      id: `profile-${Date.now()}`,
      name,
      avatarGradient,
      isKids,
    };
    const next = [...profiles, created];
    setProfiles(next);
    saveProfiles(next);
    handleSelectProfile(created);
  };

  const handleDeleteProfile = (profileId: string) => {
    const next = profiles.filter((p) => p.id !== profileId);
    const safeNext = next.length > 0 ? next : DEFAULT_PROFILES;
    setProfiles(safeNext);
    saveProfiles(safeNext);
    if (activeProfileId === profileId) {
      setActiveProfileId(null);
      saveActiveProfileId(null);
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (!value.trim()) {
      setSearchResults([]);
      setSearching(false);
    } else {
      setSearching(true);
    }
  };

  // Debounced live search via server-side TMDB proxy
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/movies/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        const data = (await res.json()) as { results?: MediaItem[] };
        setSearchResults(data.results ?? []);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setSearchResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  const isInMyList = (item: MediaItem) =>
    profileState.myList.some(
      (m) => m.id === item.id && m.media_type === item.media_type
    );

  const handleToggleList = (item: MediaItem) => {
    if (!activeProfile) return;
    setProfileState((prev) => {
      const exists = prev.myList.some(
        (m) => m.id === item.id && m.media_type === item.media_type
      );
      const nextMyList = exists
        ? prev.myList.filter(
            (m) => !(m.id === item.id && m.media_type === item.media_type)
          )
        : [item, ...prev.myList];
      const nextState = { ...prev, myList: nextMyList };
      saveProfileState(activeProfile.id, nextState);
      return nextState;
    });
  };

  const handleSelect = (item: MediaItem) => {
    setDetailItem(item);
  };

  const handlePlay = (item: MediaItem, trailerKey?: string | null) => {
    if (activeProfile) {
      setProfileState((prev) => {
        const nextContinue = upsertContinueWatching(prev.continueWatching, item);
        const nextState = { ...prev, continueWatching: nextContinue };
        saveProfileState(activeProfile.id, nextState);
        return nextState;
      });
    }
    setTrailerState({ item, trailerKey });
  };

  const allCatalogItems = useMemo(() => {
    const kidsOnly = Boolean(activeProfile?.isKids);
    return rows
      .flatMap((r) => r.items)
      .filter((item) => (!kidsOnly ? true : isKidFriendly(item)));
  }, [activeProfile?.isKids, rows]);

  const handleSurpriseMe = () => {
    const pool =
      selectedGenreId !== null
        ? allCatalogItems.filter((item) =>
            item.genre_ids.includes(selectedGenreId)
          )
        : allCatalogItems;
    const targetPool = pool.length > 0 ? pool : allCatalogItems;
    if (targetPool.length === 0) return;
    const pick = targetPool[Math.floor(Math.random() * targetPool.length)];
    handlePlay(pick);
  };

  const visibleRows = useMemo(() => {
    const kidsOnly = Boolean(activeProfile?.isKids);

    const baseRows = rows
      .map((row) => ({
        ...row,
        items: row.items.filter((item) => {
          if (kidsOnly && !isKidFriendly(item)) return false;
          if (activeFilter === "tv" || activeFilter === "movie") {
            if (item.media_type !== activeFilter) return false;
          }
          if (selectedGenreId !== null) {
            if (!item.genre_ids.includes(selectedGenreId)) return false;
          }
          return true;
        }),
      }))
      .filter((row) => row.items.length > 0);

    const extraRows: CategoryRowType[] = [];

    if (
      activeFilter === "all" &&
      selectedGenreId === null &&
      profileState.continueWatching.length > 0 &&
      activeProfile
    ) {
      const cwItems = profileState.continueWatching
        .map((entry) => entry.item)
        .filter((item) => (!kidsOnly ? true : isKidFriendly(item)));

      if (cwItems.length > 0) {
        extraRows.push({
          id: "continue-watching",
          title: `Continue Watching for ${activeProfile.name}`,
          items: cwItems,
        });
      }
    }

    if (activeFilter === "all" && selectedGenreId === null) {
      const seed =
        profileState.continueWatching[0]?.item ?? profileState.myList[0];
      if (seed) {
        const recs = getBecauseYouWatched(seed, allCatalogItems, 8);
        if (recs.length > 0) {
          extraRows.push({
            id: "because-you-watched",
            title: `Because You Watched ${seed.title}`,
            items: recs,
          });
        }
      }
    }

    return [...extraRows, ...baseRows];
  }, [
    activeFilter,
    activeProfile,
    allCatalogItems,
    profileState.continueWatching,
    profileState.myList,
    rows,
    selectedGenreId,
  ]);

  const progressByKey = useMemo(() => {
    const map: Record<string, number> = {};
    for (const entry of profileState.continueWatching) {
      map[`${entry.item.media_type}-${entry.item.id}`] = entry.progressPercent;
    }
    return map;
  }, [profileState.continueWatching]);

  const filteredSearchResults = useMemo(() => {
    if (!activeProfile?.isKids) return searchResults;
    return searchResults.filter(isKidFriendly);
  }, [activeProfile?.isKids, searchResults]);

  const activeFeatured = useMemo(() => {
    if (!activeProfile?.isKids || isKidFriendly(featured)) return featured;
    return visibleRows[0]?.items[0] ?? featured;
  }, [activeProfile?.isKids, featured, visibleRows]);

  if (!isClient) {
    return <div className={styles.wrapper} />;
  }

  if (!activeProfile) {
    return (
      <ProfileGate
        profiles={profiles}
        onSelectProfile={handleSelectProfile}
        onAddProfile={handleAddProfile}
        onDeleteProfile={handleDeleteProfile}
      />
    );
  }

  const isSearching = searchQuery.trim().length > 0;
  const ambientUrl = hoveredItem
    ? getImageUrl(hoveredItem.backdrop_path, "w500") ??
      getImageUrl(hoveredItem.poster_path, "w500")
    : null;

  return (
    <div className={styles.wrapper}>
      <div
        className={`${styles.ambientCanvas} ${
          ambientUrl ? styles.ambientActive : ""
        }`}
        style={ambientUrl ? { backgroundImage: `url(${ambientUrl})` } : undefined}
        aria-hidden="true"
      />

      <Navbar
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        myListCount={profileState.myList.length}
        activeProfile={activeProfile}
        profiles={profiles}
        onSwitchProfile={handleSelectProfile}
        onOpenProfileGate={() => {
          setActiveProfileId(null);
          saveActiveProfileId(null);
        }}
      />

      <main className={styles.main}>
        {isSearching ? (
          <section className={styles.searchSection}>
            <h1 className={styles.searchHeading}>
              {searching
                ? `Searching for "${searchQuery}"...`
                : `Results for "${searchQuery}" (${filteredSearchResults.length})`}
            </h1>

            {!searching && filteredSearchResults.length === 0 ? (
              <p className={styles.emptyState}>
                No titles matched your search. Try another keyword.
              </p>
            ) : (
              <div className={styles.grid}>
                {filteredSearchResults.map((item) => (
                  <MovieCard
                    key={`search-${item.media_type}-${item.id}`}
                    item={item}
                    inMyList={isInMyList(item)}
                    onSelect={handleSelect}
                    onPlay={handlePlay}
                    onToggleList={handleToggleList}
                  />
                ))}
              </div>
            )}
          </section>
        ) : (
          <>
            {activeFilter === "mylist" ? (
              <section className={styles.searchSection}>
                <h1 className={styles.searchHeading}>
                  {activeProfile.name}&apos;s List
                </h1>
                {profileState.myList.length === 0 ? (
                  <p className={styles.emptyState}>
                    Your list is empty. Click &ldquo;+&rdquo; on any title to save
                    it here.
                  </p>
                ) : (
                  <div className={styles.grid}>
                    {profileState.myList.map((item) => (
                      <MovieCard
                        key={`mylist-${item.media_type}-${item.id}`}
                        item={item}
                        inMyList
                        onSelect={handleSelect}
                        onPlay={handlePlay}
                        onToggleList={handleToggleList}
                      />
                    ))}
                  </div>
                )}
              </section>
            ) : (
              <>
                <HeroBillboard
                  item={activeFeatured}
                  inMyList={isInMyList(activeFeatured)}
                  onPlay={handlePlay}
                  onMoreInfo={handleSelect}
                  onToggleList={handleToggleList}
                />

                <div className={styles.rowsContainer}>
                  <FilterBar
                    selectedGenreId={selectedGenreId}
                    onSelectGenre={setSelectedGenreId}
                    onSurpriseMe={handleSurpriseMe}
                    onOpenCommandPalette={() => setCommandOpen(true)}
                  />

                  {visibleRows.map((row) => (
                    <CategoryRow
                      key={row.id}
                      id={row.id}
                      title={row.title}
                      items={row.items}
                      ranked={row.id === "top-rated"}
                      progressByKey={
                        row.id === "continue-watching" ? progressByKey : undefined
                      }
                      isInMyList={isInMyList}
                      onSelect={handleSelect}
                      onPlay={handlePlay}
                      onToggleList={handleToggleList}
                      onHoverItem={setHoveredItem}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </main>

      {commandOpen && (
        <CommandPalette
          items={allCatalogItems}
          profiles={profiles}
          activeProfile={activeProfile}
          onClose={() => setCommandOpen(false)}
          onSelectMedia={handleSelect}
          onSurpriseMe={handleSurpriseMe}
          onSwitchProfile={handleSelectProfile}
        />
      )}

      {detailItem && (
        <DetailModal
          key={`${detailItem.media_type}-${detailItem.id}`}
          item={detailItem}
          inMyList={isInMyList(detailItem)}
          onClose={() => setDetailItem(null)}
          onPlay={(item, key) => handlePlay(item, key)}
          onToggleList={handleToggleList}
          onSelectSimilar={(sim) => setDetailItem(sim)}
        />
      )}

      {trailerState && (
        <TrailerModal
          key={`trailer-${trailerState.item.media_type}-${trailerState.item.id}`}
          item={trailerState.item}
          initialTrailerKey={trailerState.trailerKey}
          onClose={() => setTrailerState(null)}
        />
      )}

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <p className={styles.footerBrand}>STREAMFLIX</p>
          <div className={styles.footerLinks}>
            <span>Audio &amp; Subtitles</span>
            <span>Media Center</span>
            <span>Privacy</span>
            <span>Contact Us</span>
            <span>Help Center</span>
            <span>Terms of Use</span>
            <span>Cookie Preferences</span>
            <a
              href="https://github.com/RitujeetSaha-2007/netflix_clone"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.footerLink}
            >
              GitHub Repository ↗
            </a>
          </div>
          <p className={styles.footerCopy}>
            Portfolio Project · Built with Next.js, TypeScript &amp; TMDB
            {usingFallback ? " · Cinematic Demo Catalog" : ""}
          </p>
        </div>
      </footer>
    </div>
  );
}
