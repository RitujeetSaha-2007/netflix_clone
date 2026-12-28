"use client";

import Image from "next/image";
import { useState } from "react";
import type { MediaItem } from "@/types/tmdb";
import { getImageUrl } from "@/lib/tmdb";
import { getGenreNames } from "@/lib/genres";
import styles from "./MovieCard.module.css";

interface MovieCardProps {
  item: MediaItem;
  inMyList: boolean;
  progressPercent?: number;
  rankNumber?: number;
  onSelect: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  onToggleList: (item: MediaItem) => void;
  onHover?: (item: MediaItem | null) => void;
}

export default function MovieCard({
  item,
  inMyList,
  progressPercent,
  rankNumber,
  onSelect,
  onPlay,
  onToggleList,
  onHover,
}: MovieCardProps) {
  const [liked, setLiked] = useState(false);

  const imageUrl =
    getImageUrl(item.backdrop_path, "w500") ??
    getImageUrl(item.poster_path, "w500");
  const matchPercent = Math.min(
    99,
    Math.max(68, Math.round(item.vote_average * 10))
  );
  const year = item.release_date ? item.release_date.slice(0, 4) : "2025";
  const genres = getGenreNames(item.genre_ids, 2);
  const ratingText = item.vote_average > 0 ? item.vote_average.toFixed(1) : "8.2";

  return (
    <article
      className={`${styles.card} ${rankNumber ? styles.rankedCard : ""}`}
      onMouseEnter={() => onHover?.(item)}
      onMouseLeave={() => onHover?.(null)}
    >
      {imageUrl && (
        <div
          className={styles.ambilight}
          style={{ backgroundImage: `url(${imageUrl})` }}
          aria-hidden="true"
        />
      )}

      {rankNumber !== undefined && (
        <span className={styles.rankNumber} aria-hidden="true">
          {rankNumber}
        </span>
      )}

      <div
        className={styles.shell}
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
        <div className={styles.mediaWrap}>
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={item.title}
              fill
              sizes="(max-width: 720px) 50vw, 290px"
              unoptimized={imageUrl.startsWith("data:")}
              className={styles.image}
            />
          ) : (
            <div className={styles.fallback}>{item.title}</div>
          )}

          <div className={styles.topBadges}>
            {item.media_type === "tv" ? (
              <span className={styles.nPill}>
                <span className={styles.nLetter}>N</span> SERIES
              </span>
            ) : (
              <span className={styles.typePill}>FILM</span>
            )}
            <span className={styles.ratingPill}>★ {ratingText}</span>
          </div>

          <div className={styles.restingOverlay}>
            <h3 className={styles.restingTitle}>{item.title}</h3>
            <p className={styles.restingMeta}>
              <span>{year}</span>
              {genres.length > 0 && (
                <>
                  <span className={styles.dot}>·</span>
                  <span>{genres.join(" · ")}</span>
                </>
              )}
            </p>
          </div>

          {progressPercent !== undefined && progressPercent > 0 && (
            <div
              className={styles.progressTrack}
              aria-label={`${progressPercent}% watched`}
            >
              <div
                className={styles.progressFill}
                style={{ width: `${Math.min(100, progressPercent)}%` }}
              />
            </div>
          )}
        </div>

        <div
          className={styles.hoverDrawer}
          onClick={(e) => e.stopPropagation()}
        >
          <div className={styles.drawerInner}>
            <div className={styles.actions}>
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
                className={`${styles.circleBtn} ${inMyList ? styles.activeBtn : ""}`}
                onClick={() => onToggleList(item)}
                aria-label={inMyList ? "Remove from My List" : "Add to My List"}
                title={inMyList ? "Remove from My List" : "Add to My List"}
              >
                {inMyList ? "✓" : "+"}
              </button>

              <button
                type="button"
                className={`${styles.circleBtn} ${liked ? styles.activeBtn : ""}`}
                onClick={() => setLiked((prev) => !prev)}
                aria-label={liked ? "Unlike" : "Like"}
                title={liked ? "Liked" : "I like this"}
              >
                {liked ? "♥" : "♡"}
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

            <div className={styles.drawerMeta}>
              <span className={styles.match}>{matchPercent}% Match</span>
              <span className={styles.maturity}>16+</span>
              <span>{year}</span>
              <span className={styles.hdTag}>HD</span>
            </div>

            {genres.length > 0 && (
              <div className={styles.genreRow}>
                {genres.map((genre, i) => (
                  <span key={genre} className={styles.genreItem}>
                    {i > 0 && <span className={styles.genreDot}>•</span>}
                    {genre}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
