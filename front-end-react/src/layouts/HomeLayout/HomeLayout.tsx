import { Outlet } from 'react-router';
import { Header } from '../../components/Header/Header';
import { Nav } from '../../components/Nav/Nav';
import styles from './HomeLayout.module.css';

export function HomeLayout() {
  return (
    <div className={styles.layout}>
      <Nav />
      <div className={styles.body}>
        <Header />
        <main className={styles.main}>
          {/* <router-outlet>: the matched child route renders here */}
          <Outlet />
        </main>
        <footer className={styles.footer}>
          <span className={styles.footerPrompt}>$</span>
          <span>ready</span>
          <span className={`${styles.footerCursor} blink`}>_</span>
        </footer>
      </div>
    </div>
  );
}
