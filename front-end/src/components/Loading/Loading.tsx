import styles from './Loading.module.css';

interface LoadingProps {
  label?: string;
}

/** `$ <label> _`. Shown while lazy route chunks or Suspense data are loading. */
export function Loading({ label = 'loading' }: LoadingProps) {
  return (
    <p className={styles.loading} role="status">
      <span className={styles.prompt} aria-hidden="true">
        $
      </span>
      <span>{label}</span>
      <span className={`blink ${styles.cursor}`} aria-hidden="true">
        _
      </span>
    </p>
  );
}
