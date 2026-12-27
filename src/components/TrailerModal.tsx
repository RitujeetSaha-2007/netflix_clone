"use client";

import { useEffect, useState } from "react";
import type { MediaDetails, MediaItem } from "@/types/tmdb";
import styles from "./TrailerModal.module.css";

interface TrailerModalProps {
  item: MediaItem;
  initialTrailerKey?: string | null;
  onClose: () => void;
}

export default function TrailerModal({
  item,
  initialTrailerKey,
  onClose,
}: TrailerModalProps) {
  const [trailerKey, setTrailerKey] = useState<string | null>(
    initialTrailerKey ?? null
  );
  const [loading, setLoading] = useState(initialTrailerKey === undefined);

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
    if (initialTrailerKey !== undefined) return;

    const controller = new AbortController();
    fetch(`/api/movies/${item.media_type}/${item.id}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: MediaDetails | null) => {
        if (!controller.signal.aborted) {
          setTrailerKey(data?.trailerKey ?? null);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setTrailerKey(null);
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [initialTrailerKey, item.id, item.media_type]);

  return (
    <div
      className={styles.backdrop}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title} trailer player`}
    >
      <div className={styles.playerBox} onClick={(e) => e.stopPropagation()}>
        <div className={styles.topBar}>
          <span className={styles.title}>{item.title} — Trailer</span>
          <button
            id="trailer-close-btn"
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close trailer player"
          >
            ✕
          </button>
        </div>

        <div className={styles.stage}>
          {loading ? (
            <div className={styles.stateMsg}>Loading trailer...</div>
          ) : trailerKey ? (
            <iframe
              className={styles.iframe}
              src={`https://www.youtube-nocookie.com/embed/${trailerKey}?autoplay=1&rel=0`}
              title={`${item.title} Trailer`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className={styles.stateMsg}>
              No official trailer available for this title.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
