"use client";

import { useRef } from "react";
import type { MediaItem } from "@/types/tmdb";
import MovieCard from "./MovieCard";
import styles from "./CategoryRow.module.css";

interface CategoryRowProps {
  id: string;
  title: string;
  items: MediaItem[];
  ranked?: boolean;
  progressByKey?: Record<string, number>;
  isInMyList: (item: MediaItem) => boolean;
  onSelect: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleList: (item: MediaItem) => void;
  onHoverItem?: (item: MediaItem | null) => void;
}

export default function CategoryRow({
  id,
  title,
  items,
  ranked = false,
  progressByKey,
  isInMyList,
  onSelect,
  onPlay,
  onToggleList,
  onHoverItem,
}: CategoryRowProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollTrack = (direction: "left" | "right") => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.round(el.clientWidth * 0.75);
    el.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  if (items.length === 0) return null;

  return (
    <section className={styles.row} aria-labelledby={`row-heading-${id}`}>
      <div className={styles.headerRow}>
        <h2 id={`row-heading-${id}`} className={styles.heading}>
          {title}
        </h2>
        <span className={styles.exploreCue} aria-hidden="true">
          Explore All ›
        </span>
      </div>

      <div className={styles.carousel}>
        <button
          type="button"
          className={`${styles.arrow} ${styles.arrowLeft}`}
          onClick={() => scrollTrack("left")}
          aria-label={`Scroll ${title} left`}
        >
          ‹
        </button>

        <div ref={trackRef} className={`${styles.track} no-scrollbar`}>
          {items.map((item, index) => {
            const key = `${item.media_type}-${item.id}`;
            return (
              <MovieCard
                key={`${id}-${key}`}
                item={item}
                inMyList={isInMyList(item)}
                rankNumber={ranked ? index + 1 : undefined}
                progressPercent={progressByKey?.[key]}
                onSelect={onSelect}
                onPlay={onPlay}
                onToggleList={onToggleList}
                onHover={onHoverItem}
              />
            );
          })}
        </div>

        <button
          type="button"
          className={`${styles.arrow} ${styles.arrowRight}`}
          onClick={() => scrollTrack("right")}
          aria-label={`Scroll ${title} right`}
        >
          ›
        </button>
      </div>
    </section>
  );
}
