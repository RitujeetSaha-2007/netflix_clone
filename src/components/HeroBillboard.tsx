"use client";

import Image from "next/image";
import type { MediaItem } from "@/types/tmdb";
import { getImageUrl } from "@/lib/tmdb";
import styles from "./HeroBillboard.module.css";

interface HeroBillboardProps {
  item: MediaItem;
  inMyList: boolean;
  onPlay: (item: MediaItem) => void;
  onMoreInfo: (item: MediaItem) => void;
  onToggleList: (item: MediaItem) => void;
}

export default function HeroBillboard({
  item,
  inMyList,
  onPlay,
  onMoreInfo,
  onToggleList,
}: HeroBillboardProps) {
  const backdropUrl = getImageUrl(item.backdrop_path, "original");
  const matchPercent = Math.min(99, Math.max(68, Math.round(item.vote_average * 10)));
  const year = item.release_date ? item.release_date.slice(0, 4) : "2025";

  return (
    <section className={styles.hero} aria-label={`Featured: ${item.title}`}>
      {backdropUrl && (
        <Image
          src={backdropUrl}
          alt={item.title}
          fill
          priority
          sizes="100vw"
          unoptimized={backdropUrl.startsWith("data:")}
          className={styles.backdrop}
        />
      )}
      <div className={styles.vignetteLeft} />
      <div className={styles.vignetteBottom} />

      <div className={styles.content}>
        <div className={styles.seriesBadge}>
          <span className={styles.nMark}>N</span>
          <span className={styles.seriesLabel}>
            {item.media_type === "tv" ? "SERIES" : "FILM"}
          </span>
        </div>

        <h1 className={styles.title}>{item.title}</h1>

        <div className={styles.metaRow}>
          <span className={styles.matchScore}>{matchPercent}% Match</span>
          <span className={styles.dot}>•</span>
          <span className={styles.year}>{year}</span>
          <span className={styles.hdBadge}>4K ULTRA HD</span>
          <span className={styles.hdBadge}>5.1</span>
        </div>

        <p className={styles.overview}>{item.overview}</p>

        <div className={styles.actions}>
          <button
            id="billboard-play-btn"
            type="button"
            className={`btn btn-primary ${styles.playAction}`}
            onClick={() => onPlay(item)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 4l15 8-15 8V4z" />
            </svg>
            Play
          </button>

          <button
            id="billboard-info-btn"
            type="button"
            className="btn btn-secondary"
            onClick={() => onMoreInfo(item)}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4M12 8h.01" />
            </svg>
            More Info
          </button>

          <button
            id="billboard-mylist-btn"
            type="button"
            className={`btn ${styles.listBtn}`}
            onClick={() => onToggleList(item)}
            aria-label={inMyList ? "Remove from My List" : "Add to My List"}
          >
            {inMyList ? "✓ In My List" : "+ My List"}
          </button>
        </div>
      </div>

      <div className={styles.ageRating} aria-hidden="true">
        <span>TV-MA</span>
      </div>
    </section>
  );
}
