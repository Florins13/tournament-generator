import styles from './Header.module.css';

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <span className={styles.logo}>TOURNAMENT.GEN</span>
        <span className={styles.version}>v1.0.0</span>
      </div>
      <div className={styles.status}>
        <span className={styles.statusDot} />
        <span className={styles.statusText}>SYS&nbsp;ONLINE</span>
        <span className={styles.statusSep}>|</span>
        <span className={styles.statusText}>AUTH&nbsp;ACTIVE</span>
      </div>
    </header>
  );
}
