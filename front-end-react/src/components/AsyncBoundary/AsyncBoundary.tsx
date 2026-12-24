import { Suspense, type ReactNode } from 'react';
import { ErrorBoundary } from '../ErrorBoundary/ErrorBoundary';
import { Loading } from '../Loading/Loading';
import styles from './AsyncBoundary.module.css';

interface AsyncBoundaryProps {
  loadingLabel: string;
  /** Start a fresh request before the boundary re-renders its children. */
  onRetry: () => void;
  children: ReactNode;
}

/**
 * The React version of:
 *   @if (data$ | async; as data) { …children… } @else { loading } (+ error handling)
 * Suspense shows the fallback while a child is waiting on `use(promise)`;
 * ErrorBoundary shows the error if that promise rejects.
 */
export function AsyncBoundary({ loadingLabel, onRetry, children }: AsyncBoundaryProps) {
  return (
    <ErrorBoundary
      fallback={(error, reset) => (
        <p className={styles.error} role="alert">
          {error instanceof Error ? error.message : 'UNKNOWN_ERROR'}
          <button
            className={styles.retry}
            type="button"
            onClick={() => {
              onRetry();
              reset();
            }}
          >
            [ RETRY ]
          </button>
        </p>
      )}
    >
      <Suspense fallback={<Loading label={loadingLabel} />}>{children}</Suspense>
    </ErrorBoundary>
  );
}
