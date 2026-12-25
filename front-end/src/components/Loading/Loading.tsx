import styles from './Loading.module.css';

interface LoadingProps {
  label?: string;
}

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
