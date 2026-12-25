import styles from './AsyncBoundary.module.css';

interface ErrorWithRetryProps {
  error: unknown;
  onRetry: () => void;
}

/** The error + [ RETRY ] message, shared by the ErrorBoundary fallback and `useQuery`'s `isError`. */
export function ErrorWithRetry({ error, onRetry }: ErrorWithRetryProps) {
  return (
    <p className={styles.error} role="alert">
      {error instanceof Error ? error.message : 'UNKNOWN_ERROR'}
      <button className={styles.retry} type="button" onClick={onRetry}>
        [ RETRY ]
      </button>
    </p>
  );
}
