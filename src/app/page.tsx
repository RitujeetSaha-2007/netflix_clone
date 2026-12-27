import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <span className={styles.logo}>STREAMFLIX</span>
        <span className={styles.tag}>Portfolio Build · Step 1</span>
      </header>

      <main className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.title}>Unlimited movies, TV shows, and more.</h1>
          <p className={styles.subtitle}>
            Design system and Next.js App Router foundation initialized. Ready to
            connect the TMDB movie catalog and build the browse experience.
          </p>
          <div className={styles.actions}>
            <button id="hero-play-btn" type="button" className="btn btn-primary">
              ▶ Play Preview
            </button>
            <button id="hero-info-btn" type="button" className="btn btn-secondary">
              ⓘ More Info
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
