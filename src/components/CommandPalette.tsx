"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { MediaItem } from "@/types/tmdb";
import type { UserProfile } from "@/types/profile";
import { getGenreNames } from "@/lib/genres";
import styles from "./CommandPalette.module.css";

interface CommandPaletteProps {
  items: MediaItem[];
  profiles: UserProfile[];
  activeProfile: UserProfile;
  onClose: () => void;
  onSelectMedia: (item: MediaItem) => void;
  onSurpriseMe: () => void;
  onSwitchProfile: (profile: UserProfile) => void;
}

type CommandAction =
  | { kind: "media"; id: string; label: string; sub: string; item: MediaItem }
  | { kind: "surprise"; id: string; label: string; sub: string }
  | { kind: "profile"; id: string; label: string; sub: string; profile: UserProfile };

export default function CommandPalette({
  items,
  profiles,
  activeProfile,
  onClose,
  onSelectMedia,
  onSurpriseMe,
  onSwitchProfile,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const uniqueItems = useMemo(() => {
    const seen = new Set<string>();
    const list: MediaItem[] = [];
    for (const item of items) {
      const key = `${item.media_type}-${item.id}`;
      if (!seen.has(key)) {
        seen.add(key);
        list.push(item);
      }
    }
    return list;
  }, [items]);

  const actions: CommandAction[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list: CommandAction[] = [];

    if (!q || "surprise me random play".includes(q)) {
      list.push({
        kind: "surprise",
        id: "cmd-surprise",
        label: "Surprise Me — Play a Random Title",
        sub: "Instant pick from your catalog",
      });
    }

    for (const profile of profiles) {
      if (profile.id === activeProfile.id) continue;
      if (!q || profile.name.toLowerCase().includes(q) || "switch profile".includes(q)) {
        list.push({
          kind: "profile",
          id: `cmd-profile-${profile.id}`,
          label: `Switch to ${profile.name}`,
          sub: profile.isKids ? "Kids Profile" : "Standard Profile",
          profile,
        });
      }
    }

    const matchingMedia = uniqueItems
      .filter((item) => {
        if (!q) return true;
        const genres = getGenreNames(item.genre_ids, 3).join(" ").toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          genres.includes(q) ||
          item.media_type.includes(q)
        );
      })
      .slice(0, 7);

    for (const item of matchingMedia) {
      const genres = getGenreNames(item.genre_ids, 2).join(" · ");
      const year = item.release_date ? item.release_date.slice(0, 4) : "";
      list.push({
        kind: "media",
        id: `cmd-media-${item.media_type}-${item.id}`,
        label: item.title,
        sub: `${item.media_type === "tv" ? "Series" : "Movie"}${year ? ` · ${year}` : ""}${genres ? ` · ${genres}` : ""}`,
        item,
      });
    }

    return list;
  }, [activeProfile.id, profiles, query, uniqueItems]);

  const safeIndex =
    actions.length === 0 ? 0 : Math.min(selectedIndex, actions.length - 1);

  const runAction = (action: CommandAction) => {
    if (action.kind === "media") {
      onSelectMedia(action.item);
    } else if (action.kind === "surprise") {
      onSurpriseMe();
    } else if (action.kind === "profile") {
      onSwitchProfile(action.profile);
    }
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        actions.length === 0 ? 0 : (prev + 1) % actions.length
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        actions.length === 0 ? 0 : (prev - 1 + actions.length) % actions.length
      );
    } else if (e.key === "Enter" && actions[safeIndex]) {
      e.preventDefault();
      runAction(actions[safeIndex]);
    }
  };

  return (
    <div
      className={styles.backdrop}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Quick Command Palette"
    >
      <div
        className={styles.palette}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className={styles.inputRow}>
          <span className={styles.searchIcon}>⌘</span>
          <input
            ref={inputRef}
            id="command-palette-input"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Jump to a movie, genre, or switch profile..."
            className={styles.input}
          />
          <kbd className={styles.escHint}>ESC</kbd>
        </div>

        <div className={styles.results} role="listbox">
          {actions.length === 0 ? (
            <p className={styles.empty}>No matching commands or titles.</p>
          ) : (
            actions.map((action, idx) => (
              <button
                key={action.id}
                type="button"
                role="option"
                aria-selected={idx === safeIndex}
                className={`${styles.item} ${
                  idx === safeIndex ? styles.itemActive : ""
                }`}
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={() => runAction(action)}
              >
                <span className={styles.itemKind}>
                  {action.kind === "surprise"
                    ? "🎲"
                    : action.kind === "profile"
                      ? "👤"
                      : "▶"}
                </span>
                <span className={styles.itemText}>
                  <span className={styles.itemLabel}>{action.label}</span>
                  <span className={styles.itemSub}>{action.sub}</span>
                </span>
                {idx === safeIndex && <kbd className={styles.enterHint}>↵</kbd>}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
