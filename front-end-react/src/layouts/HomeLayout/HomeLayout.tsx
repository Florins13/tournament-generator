import type { ReactNode } from 'react';
import { Header } from '../../components/Header/Header';
import { Nav } from '../../components/Nav/Nav';
import styles from './HomeLayout.module.css';

interface HomeLayoutProps {
  // `children` = whatever is placed between <HomeLayout>…</HomeLayout> (like <ng-content>).
  // Replaced by react-router's <Outlet /> in Step 5.
  children: ReactNode;
}

export function HomeLayout({ children }: HomeLayoutProps) {
  return (
    <div className={styles.layout}>
      <Nav />
      <div className={styles.body}>
        <Header />
        <main className={styles.main}>{children}</main>
        <footer className={styles.footer}>
          <span className={styles.footerPrompt}>$</span>
          <span>ready</span>
          <span className={`${styles.footerCursor} blink`}>_</span>
        </footer>
      </div>
    </div>
  );
}
