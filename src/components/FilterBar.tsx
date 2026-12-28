"use client";

import styles from "./FilterBar.module.css";

export interface GenreChip {
  id: number | null;
  label: string;
}

export const GENRE_CHIPS: GenreChip[] = [
  { id: null, label: "All Genres" },
  { id: 28, label: "Action" },
  { id: 878, label: "Sci-Fi" },
  { id: 53, label: "Thriller" },
  { id: 18, label: "Drama" },
  { id: 35, label: "Comedy" },
  { id: 9648, label: "Mystery" },
];

interface FilterBarProps {
  selectedGenreId: number | null;
  onSelectGenre: (genreId: number | null) => void;
  onSurpriseMe: () => void;
  onOpenCommandPalette: () => void;
}

export default function FilterBar({
  selectedGenreId,
  onSelectGenre,
  onSurpriseMe,
  onOpenCommandPalette,
}: FilterBarProps) {
  return (
    <div className={styles.bar}>
      <div className={`${styles.chips} no-scrollbar`} role="tablist" aria-label="Filter by genre">
        {GENRE_CHIPS.map((chip) => {
          const active = selectedGenreId === chip.id;
          return (
            <button
              key={chip.label}
              type="button"
              role="tab"
              aria-selected={active}
              className={`${styles.chip} ${active ? styles.chipActive : ""}`}
              onClick={() => onSelectGenre(chip.id)}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      <div className={styles.tools}>
        <button
          id="surprise-me-btn"
          type="button"
          className={styles.surpriseBtn}
          onClick={onSurpriseMe}
          title="Play a random title from your catalog"
        >
          <span>🎲</span>
          <span>Surprise Me</span>
        </button>

        <button
          id="cmd-palette-trigger"
          type="button"
          className={styles.cmdBtn}
          onClick={onOpenCommandPalette}
          title="Open Quick Command Palette (Ctrl+K)"
        >
          <span>Quick Jump</span>
          <kbd className={styles.kbd}>Ctrl K</kbd>
        </button>
      </div>
    </div>
  );
}
