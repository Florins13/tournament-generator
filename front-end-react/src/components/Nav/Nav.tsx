import styles from './Nav.module.css';

// Temporary: plain <a> links. Replaced by react-router <NavLink> in Step 5.
const links = [
  { to: '/home/new-tournament', label: 'NEW_TOURNAMENT' },
  { to: '/home/view', label: 'VIEW_ALL' },
];

export function Nav() {
  return (
    <nav className={styles.nav}>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>// NAVIGATION</div>
        {links.map((link) => (
          <a key={link.to} className={styles.item} href={link.to}>
            <span className={styles.icon} aria-hidden="true">
              ▶
            </span>
            <span>{link.label}</span>
          </a>
        ))}
      </div>
      <div className={styles.footer}>
        <span>// TOURNAMENT.GEN</span>
        <span>v1.0.0</span>
      </div>
    </nav>
  );
}
