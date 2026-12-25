import { Suspense, type ReactNode } from 'react';
import { ErrorBoundary } from '../ErrorBoundary/ErrorBoundary';
import { Loading } from '../Loading/Loading';
import { ErrorWithRetry } from './ErrorWithRetry';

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
        <ErrorWithRetry
          error={error}
          onRetry={() => {
            onRetry();
            reset();
          }}
        />
      )}
    >
      <Suspense fallback={<Loading label={loadingLabel} />}>{children}</Suspense>
    </ErrorBoundary>
  );
}
