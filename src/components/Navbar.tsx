"use client";

import { useEffect, useRef, useState } from "react";
import type { UserProfile } from "@/types/profile";
import styles from "./Navbar.module.css";

export type NavFilter = "all" | "tv" | "movie" | "mylist";

interface NavbarProps {
  activeFilter: NavFilter;
  onFilterChange: (filter: NavFilter) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  myListCount: number;
  activeProfile: UserProfile;
  profiles: UserProfile[];
  onSwitchProfile: (profile: UserProfile) => void;
  onOpenProfileGate: () => void;
}

const NAV_ITEMS: { id: NavFilter; label: string }[] = [
  { id: "all", label: "Home" },
  { id: "tv", label: "TV Shows" },
  { id: "movie", label: "Movies" },
  { id: "mylist", label: "My List" },
];

export default function Navbar({
  activeFilter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  myListCount,
  activeProfile,
  profiles,
  onSwitchProfile,
  onOpenProfileGate,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      inputRef.current?.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", handleOutside);
    return () => window.removeEventListener("mousedown", handleOutside);
  }, [menuOpen]);

  return (
    <header className={`${styles.navbar} ${scrolled ? styles.scrolled : ""}`}>
      <div className={styles.left}>
        <button
          id="nav-logo-btn"
          type="button"
          className={styles.logo}
          onClick={() => {
            onFilterChange("all");
            onSearchChange("");
            setSearchOpen(false);
          }}
        >
          STREAMFLIX
        </button>

        <nav className={styles.navLinks} aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              id={`nav-link-${item.id}`}
              type="button"
              className={`${styles.navLink} ${
                activeFilter === item.id && !searchQuery ? styles.active : ""
              }`}
              onClick={() => {
                onFilterChange(item.id);
                onSearchChange("");
              }}
            >
              {item.label}
              {item.id === "mylist" && myListCount > 0 && (
                <span className={styles.badge}>{myListCount}</span>
              )}
            </button>
          ))}
        </nav>
      </div>

      <div className={styles.right}>
        <div
          className={`${styles.searchBox} ${
            searchOpen || searchQuery ? styles.searchBoxOpen : ""
          }`}
        >
          <button
            id="nav-search-toggle"
            type="button"
            aria-label="Search titles"
            className={styles.iconBtn}
            onClick={() => setSearchOpen((prev) => !prev)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </button>

          <input
            ref={inputRef}
            id="nav-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Titles, genres..."
            className={styles.searchInput}
            aria-label="Search movies and TV shows"
          />

          {searchQuery && (
            <button
              id="nav-search-clear"
              type="button"
              aria-label="Clear search"
              className={styles.clearBtn}
              onClick={() => onSearchChange("")}
            >
              ✕
            </button>
          )}
        </div>

        <div className={styles.profileWrap} ref={menuRef}>
          <button
            id="nav-profile-btn"
            type="button"
            className={styles.profileBtn}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={`Active profile: ${activeProfile.name}`}
          >
            <span
              className={styles.profileChip}
              style={{ background: activeProfile.avatarGradient }}
            >
              {activeProfile.name[0]?.toUpperCase() || "U"}
            </span>
            <span className={styles.caret}>▾</span>
          </button>

          {menuOpen && (
            <div className={styles.dropdown} role="menu">
              <div className={styles.dropdownHeader}>
                Signed in as <strong>{activeProfile.name}</strong>
                {activeProfile.isKids && (
                  <span className={styles.kidsPill}>KIDS</span>
                )}
              </div>

              <div className={styles.dropdownList}>
                {profiles
                  .filter((p) => p.id !== activeProfile.id)
                  .map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      role="menuitem"
                      className={styles.dropdownItem}
                      onClick={() => {
                        onSwitchProfile(p);
                        setMenuOpen(false);
                      }}
                    >
                      <span
                        className={styles.miniAvatar}
                        style={{ background: p.avatarGradient }}
                      >
                        {p.name[0]?.toUpperCase() || "U"}
                      </span>
                      <span>{p.name}</span>
                    </button>
                  ))}
              </div>

              <button
                id="nav-manage-profiles"
                type="button"
                role="menuitem"
                className={styles.dropdownFooterBtn}
                onClick={() => {
                  setMenuOpen(false);
                  onOpenProfileGate();
                }}
              >
                Switch / Manage Profiles
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
