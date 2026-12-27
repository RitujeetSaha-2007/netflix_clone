"use client";

import { useEffect, useMemo, useState } from "react";
import type { CategoryRow as CategoryRowType, MediaItem } from "@/types/tmdb";
import Navbar, { type NavFilter } from "./Navbar";
import HeroBillboard from "./HeroBillboard";
import CategoryRow from "./CategoryRow";
import MovieCard from "./MovieCard";
import DetailModal from "./DetailModal";
import TrailerModal from "./TrailerModal";
import styles from "./BrowseView.module.css";

interface BrowseViewProps {
  featured: MediaItem;
  rows: CategoryRowType[];
  usingFallback: boolean;
}

export default function BrowseView({
  featured,
  rows,
  usingFallback,
}: BrowseViewProps) {
  const [activeFilter, setActiveFilter] = useState<NavFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<MediaItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [myList, setMyList] = useState<MediaItem[]>([]);
  const [detailItem, setDetailItem] = useState<MediaItem | null>(null);
  const [trailerState, setTrailerState] = useState<{
    item: MediaItem;
    trailerKey?: string | null;
  } | null>(null);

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
    myList.some((m) => m.id === item.id && m.media_type === item.media_type);

  const handleToggleList = (item: MediaItem) => {
    setMyList((prev) => {
      const exists = prev.some(
        (m) => m.id === item.id && m.media_type === item.media_type
      );
      return exists
        ? prev.filter(
            (m) => !(m.id === item.id && m.media_type === item.media_type)
          )
        : [item, ...prev];
    });
  };

  const handleSelect = (item: MediaItem) => {
    setDetailItem(item);
  };

  const handlePlay = (item: MediaItem, trailerKey?: string | null) => {
    setTrailerState({ item, trailerKey });
  };

  const visibleRows = useMemo(() => {
    if (activeFilter === "all") return rows;
    if (activeFilter === "mylist") {
      return myList.length > 0
        ? [{ id: "mylist", title: "My List", items: myList }]
        : [];
    }
    return rows
      .map((row) => ({
        ...row,
        items: row.items.filter((item) => item.media_type === activeFilter),
      }))
      .filter((row) => row.items.length > 0);
  }, [activeFilter, myList, rows]);

  const isSearching = searchQuery.trim().length > 0;

  return (
    <div className={styles.wrapper}>
      <Navbar
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        myListCount={myList.length}
      />

      <main className={styles.main}>
        {isSearching ? (
          <section className={styles.searchSection}>
            <h1 className={styles.searchHeading}>
              {searching
                ? `Searching for "${searchQuery}"...`
                : `Results for "${searchQuery}" (${searchResults.length})`}
            </h1>

            {!searching && searchResults.length === 0 ? (
              <p className={styles.emptyState}>
                No titles matched your search. Try another keyword.
              </p>
            ) : (
              <div className={styles.grid}>
                {searchResults.map((item) => (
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
                <h1 className={styles.searchHeading}>My List</h1>
                {myList.length === 0 ? (
                  <p className={styles.emptyState}>
                    Your list is empty. Click &ldquo;+&rdquo; on any title to save
                    it here.
                  </p>
                ) : (
                  <div className={styles.grid}>
                    {myList.map((item) => (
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
                  item={featured}
                  inMyList={isInMyList(featured)}
                  onPlay={handlePlay}
                  onMoreInfo={handleSelect}
                  onToggleList={handleToggleList}
                />

                <div className={styles.rowsContainer}>
                  {visibleRows.map((row) => (
                    <CategoryRow
                      key={row.id}
                      id={row.id}
                      title={row.title}
                      items={row.items}
                      isInMyList={isInMyList}
                      onSelect={handleSelect}
                      onPlay={handlePlay}
                      onToggleList={handleToggleList}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </main>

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
        <p>
          StreamFlix Portfolio Project · Built with Next.js, TypeScript &amp; TMDB
          {usingFallback ? " (Offline Demo Catalog Active)" : ""}
        </p>
      </footer>
    </div>
  );
}
