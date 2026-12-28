import styles from "./loading.module.css";

export default function Loading() {
  return (
    <div className={styles.shell} aria-busy="true" aria-label="Loading StreamFlix">
      <div className={styles.heroSkeleton}>
        <div className={styles.heroContent}>
          <div className={`${styles.shimmer} ${styles.pill}`} />
          <div className={`${styles.shimmer} ${styles.title}`} />
          <div className={`${styles.shimmer} ${styles.line}`} />
          <div className={`${styles.shimmer} ${styles.lineShort}`} />
          <div className={styles.btnRow}>
            <div className={`${styles.shimmer} ${styles.btn}`} />
            <div className={`${styles.shimmer} ${styles.btn}`} />
          </div>
        </div>
      </div>

      <div className={styles.rows}>
        {[0, 1, 2].map((row) => (
          <div key={row} className={styles.row}>
            <div className={`${styles.shimmer} ${styles.rowTitle}`} />
            <div className={styles.cards}>
              {[0, 1, 2, 3, 4].map((card) => (
                <div key={card} className={`${styles.shimmer} ${styles.card}`} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
