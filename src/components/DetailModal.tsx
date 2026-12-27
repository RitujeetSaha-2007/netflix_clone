"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { MediaDetails, MediaItem } from "@/types/tmdb";
import { getImageUrl } from "@/lib/tmdb";
import styles from "./DetailModal.module.css";

interface DetailModalProps {
  item: MediaItem;
  inMyList: boolean;
  onClose: () => void;
  onPlay: (item: MediaItem, trailerKey?: string | null) => void;
  onToggleList: (item: MediaItem) => void;
  onSelectSimilar: (item: MediaItem) => void;
}

export default function DetailModal({
  item,
  inMyList,
  onClose,
  onPlay,
  onToggleList,
  onSelectSimilar,
}: DetailModalProps) {
  const [details, setDetails] = useState<MediaDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/movies/${item.media_type}/${item.id}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: MediaDetails | null) => {
        if (!controller.signal.aborted) {
          setDetails(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [item.id, item.media_type]);

  const active = details ?? item;
  const backdropUrl = getImageUrl(active.backdrop_path, "original");
  const matchPercent = Math.min(99, Math.max(68, Math.round(active.vote_average * 10)));
  const year = active.release_date ? active.release_date.slice(0, 4) : "";

  const durationLabel = details?.runtime
    ? `${Math.floor(details.runtime / 60)}h ${details.runtime % 60}m`
    : details?.number_of_seasons
      ? `${details.number_of_seasons} Season${details.number_of_seasons > 1 ? "s" : ""}`
      : null;

  return (
    <div
      className={styles.backdrop}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Details for ${active.title}`}
    >
      <article className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button
          id="detail-close-btn"
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close modal"
        >
          ✕
        </button>

        <div className={styles.hero}>
          {backdropUrl && (
            <Image
              src={backdropUrl}
              alt={active.title}
              fill
              sizes="(max-width: 880px) 100vw, 860px"
              unoptimized={backdropUrl.startsWith("data:")}
              className={styles.heroImg}
            />
          )}
          <div className={styles.heroGradient} />

          <div className={styles.heroContent}>
            <h2 className={styles.title}>{active.title}</h2>
            {details?.tagline && (
              <p className={styles.tagline}>{details.tagline}</p>
            )}
            <div className={styles.actions}>
              <button
                id="detail-play-btn"
                type="button"
                className="btn btn-primary"
                onClick={() => onPlay(active, details?.trailerKey)}
              >
                ▶ Play Trailer
              </button>
              <button
                id="detail-mylist-btn"
                type="button"
                className={`btn ${styles.listBtn}`}
                onClick={() => onToggleList(item)}
              >
                {inMyList ? "✓ In My List" : "+ My List"}
              </button>
            </div>
          </div>
        </div>

        <div className={styles.body}>
          <div className={styles.infoGrid}>
            <div className={styles.leftCol}>
              <div className={styles.metaRow}>
                <span className={styles.match}>{matchPercent}% Match</span>
                {year && <span>{year}</span>}
                {durationLabel && <span>{durationLabel}</span>}
                <span className={styles.badge}>HD</span>
              </div>
              <p className={styles.overview}>{active.overview}</p>
            </div>

            <div className={styles.rightCol}>
              {loading ? (
                <p className={styles.muted}>Loading cast &amp; genres...</p>
              ) : (
                <>
                  {details?.genres && details.genres.length > 0 && (
                    <p className={styles.metaLine}>
                      <span className={styles.label}>Genres: </span>
                      {details.genres.map((g) => g.name).join(", ")}
                    </p>
                  )}
                  {details?.cast && details.cast.length > 0 && (
                    <p className={styles.metaLine}>
                      <span className={styles.label}>Cast: </span>
                      {details.cast
                        .slice(0, 5)
                        .map((c) => c.name)
                        .join(", ")}
                    </p>
                  )}
                </>
              )}
            </div>
          </div>

          {details?.similar && details.similar.length > 0 && (
            <section className={styles.similarSection}>
              <h3 className={styles.similarHeading}>More Like This</h3>
              <div className={styles.similarGrid}>
                {details.similar.map((sim) => {
                  const simImg =
                    getImageUrl(sim.backdrop_path, "w500") ??
                    getImageUrl(sim.poster_path, "w500");
                  return (
                    <button
                      key={`sim-${sim.media_type}-${sim.id}`}
                      type="button"
                      className={styles.similarCard}
                      onClick={() => onSelectSimilar(sim)}
                    >
                      <div className={styles.similarThumb}>
                        {simImg ? (
                          <Image
                            src={simImg}
                            alt={sim.title}
                            fill
                            sizes="260px"
                            unoptimized={simImg.startsWith("data:")}
                            className={styles.similarImg}
                          />
                        ) : (
                          <div className={styles.similarFallback}>{sim.title}</div>
                        )}
                      </div>
                      <div className={styles.similarInfo}>
                        <span className={styles.similarTitle}>{sim.title}</span>
                        <span className={styles.similarYear}>
                          {sim.release_date ? sim.release_date.slice(0, 4) : ""}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </article>
    </div>
  );
}
