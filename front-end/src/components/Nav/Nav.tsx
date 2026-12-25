import { NavLink } from 'react-router';
import styles from './Nav.module.css';

// Relative paths, resolved against the parent route (/home), like routerLink="view".
const sections = [
  {
    title: '// NAVIGATION',
    links: [
      { to: 'new-tournament', label: 'NEW_TOURNAMENT' },
      { to: 'view', label: 'VIEW_ALL' },
    ],
  },
  {
    title: '// TANSTACK QUERY',
    links: [
      { to: 'query/new-tournament', label: 'Q_NEW_TOURNAMENT' },
      { to: 'query/view', label: 'Q_VIEW_ALL' },
    ],
  },
];

export function Nav() {
  return (
    <nav className={styles.nav}>
      {sections.map((section) => (
        <div key={section.title} className={styles.section}>
          <div className={styles.sectionTitle}>{section.title}</div>
          {section.links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              // routerLinkActive="active"
              className={({ isActive }) =>
                isActive ? `${styles.item} ${styles.active}` : styles.item
              }
            >
              <span className={styles.icon} aria-hidden="true">
                ▶
              </span>
              <span>{link.label}</span>
            </NavLink>
          ))}
        </div>
      ))}
      <div className={styles.footer}>
        <span>// TOURNAMENT.GEN</span>
        <span>v1.0.0</span>
      </div>
    </nav>
  );
}
