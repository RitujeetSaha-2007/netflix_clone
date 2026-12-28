"use client";

import Image from "next/image";
import type { MediaItem } from "@/types/tmdb";
import { getImageUrl } from "@/lib/tmdb";
import styles from "./MovieCard.module.css";

interface MovieCardProps {
  item: MediaItem;
  inMyList: boolean;
  progressPercent?: number;
  rankNumber?: number;
  onSelect: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleList: (item: MediaItem) => void;
}

export default function MovieCard({
  item,
  inMyList,
  progressPercent,
  rankNumber,
  onSelect,
  onPlay,
  onToggleList,
}: MovieCardProps) {
  const imageUrl =
    getImageUrl(item.backdrop_path, "w500") ??
    getImageUrl(item.poster_path, "w500");
  const matchPercent = Math.min(99, Math.max(65, Math.round(item.vote_average * 10)));
  const year = item.release_date ? item.release_date.slice(0, 4) : "";

  return (
    <article
      className={`${styles.card} ${rankNumber ? styles.rankedCard : ""}`}
    >
      {rankNumber !== undefined && (
        <span className={styles.rankNumber} aria-hidden="true">
          {rankNumber}
        </span>
      )}

      <div
        className={styles.mediaWrap}
        onClick={() => onSelect(item)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect(item);
          }
        }}
        aria-label={`Open details for ${item.title}`}
      >
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={item.title}
            fill
            sizes="(max-width: 720px) 50vw, 270px"
            unoptimized={imageUrl.startsWith("data:")}
            className={styles.image}
          />
        ) : (
          <div className={styles.fallback}>{item.title}</div>
        )}

        {item.media_type === "tv" && (
          <span className={styles.nBadge} aria-hidden="true">
            N
          </span>
        )}

        <div className={styles.restingBar}>
          <span className={styles.restingTitle}>{item.title}</span>
        </div>

        <div className={styles.overlay}>
          <div className={styles.actions} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className={`${styles.circleBtn} ${styles.playBtn}`}
              onClick={() => onPlay(item)}
              aria-label={`Play ${item.title}`}
              title="Play"
            >
              ▶
            </button>

            <button
              type="button"
              className={styles.circleBtn}
              onClick={() => onToggleList(item)}
              aria-label={inMyList ? "Remove from My List" : "Add to My List"}
              title={inMyList ? "Remove from My List" : "Add to My List"}
            >
              {inMyList ? "✓" : "+"}
            </button>

            <button
              type="button"
              className={`${styles.circleBtn} ${styles.infoBtn}`}
              onClick={() => onSelect(item)}
              aria-label={`More info about ${item.title}`}
              title="More Info"
            >
              ⌄
            </button>
          </div>

          <h3 className={styles.title}>{item.title}</h3>
          <div className={styles.meta}>
            <span className={styles.match}>{matchPercent}% Match</span>
            {year && <span>{year}</span>}
            <span className={styles.type}>
              {item.media_type === "tv" ? "TV" : "Movie"}
            </span>
          </div>
        </div>

        {progressPercent !== undefined && progressPercent > 0 && (
          <div className={styles.progressTrack} aria-label={`${progressPercent}% watched`}>
            <div
              className={styles.progressFill}
              style={{ width: `${Math.min(100, progressPercent)}%` }}
            />
          </div>
        )}
      </div>
    </article>
  );
}
