import { useQuery } from '@tanstack/react-query';
import { ErrorWithRetry } from '../../components/AsyncBoundary/ErrorWithRetry';
import { CommandLine } from '../../components/CommandLine/CommandLine';
import { Loading } from '../../components/Loading/Loading';
import { tournamentsQuery } from '../../query/tournamentQueries';
import { TournamentList } from './TournamentList';
import styles from './ViewPage.module.css';

/**
 * TanStack Query, "classic" style: `useQuery` returns flags, and the component branches on them.
 * Closest to Angular's `@if (x$ | async; as x) { … } @else { loading }`, but with the error,
 * retry and background-refresh states built in. No Suspense, no ErrorBoundary needed.
 */
export function ViewPageQuery() {
  const { data, error, isPending, isError, isFetching, refetch } = useQuery(tournamentsQuery());

  return (
    <div className={styles.page}>
      <CommandLine cmd="ls" args="./tournaments --cache" />
      {isPending ? (
        // `isPending` = no data YET. After the first load, refetches keep showing old data.
        <Loading label="fetching records" />
      ) : isError ? (
        <ErrorWithRetry error={error} onRetry={() => void refetch()} />
      ) : (
        <>
          {/* `isFetching` = a request is in flight, even while cached data is on screen. */}
          {isFetching && (
            <p className={styles.info} role="status">
              ↻ refreshing in background…
            </p>
          )}
          <TournamentList tournaments={data} basePath="/home/query" />
        </>
      )}
    </div>
  );
}
