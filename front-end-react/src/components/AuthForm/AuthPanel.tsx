import type { ReactNode } from 'react';
import styles from './AuthForm.module.css';

interface AuthPanelProps {
  title: string;
  subtitle: string;
  /** The form itself. Like Angular content projection (`<ng-content>`). */
  children: ReactNode;
}

/** Centered terminal-style panel shared by Login and Register. */
export function AuthPanel({ title, subtitle, children }: AuthPanelProps) {
  return (
    <main className={styles.page}>
      <section className={styles.panel}>
        <header className={styles.header}>
          <h1 className={styles.title}>{title}</h1>
          <div className={styles.subtitle}>{subtitle}</div>
        </header>
        {children}
      </section>
    </main>
  );
}
