import { useQuery } from '@tanstack/react-query';
import { CommandLine } from '../../components/CommandLine/CommandLine';
import { ErrorWithRetry } from '../../components/ErrorWithRetry/ErrorWithRetry';
import { Loading } from '../../components/Loading/Loading';
import { tournamentsQuery } from '../../query/tournamentQueries';
import { TournamentList } from './TournamentList';
import styles from './ViewPage.module.css';

export function ViewPage() {
  const { data, error, isPending, isError, isFetching, refetch } = useQuery(tournamentsQuery());

  return (
    <div className={styles.page}>
      <CommandLine cmd="ls" args="./tournaments" />
      {isPending ? (
        <Loading label="fetching records" />
      ) : isError ? (
        <ErrorWithRetry error={error} onRetry={() => void refetch()} />
      ) : (
        <>
          {isFetching && (
            <p className={styles.info} role="status">
              ↻ refreshing…
            </p>
          )}
          <TournamentList tournaments={data} />
        </>
      )}
    </div>
  );
}
