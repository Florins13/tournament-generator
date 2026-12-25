import { useQueryErrorResetBoundary, useSuspenseQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { AsyncBoundary } from '../../components/AsyncBoundary/AsyncBoundary';
import { CommandLine } from '../../components/CommandLine/CommandLine';
import { tournamentsQuery, useSaveTournament } from '../../query/tournamentQueries';
import styles from './EditTournamentPage.module.css';
import { TournamentEditor } from './TournamentEditor';

/**
 * TanStack Query, Suspense style: same <AsyncBoundary> (Suspense + ErrorBoundary) as the Context
 * version. Only the retry changes: `reset()` tells TanStack "the next render may fetch again"
 * (otherwise it would re-throw the cached error immediately).
 */
export function EditTournamentPageQuery() {
  const { id } = useParams();
  const { reset } = useQueryErrorResetBoundary();

  return (
    <div className={styles.page}>
      <CommandLine cmd="edit" args={`tournament_id=${id} --cache`} />
      <AsyncBoundary loadingLabel="loading tournament" onRetry={reset}>
        <QueryTournamentEditor key={id} id={Number(id)} />
      </AsyncBoundary>
    </div>
  );
}

function QueryTournamentEditor({ id }: { id: number }) {
  // Suspends like `use(promise)`, but the promise lives in the shared cache. Same key as View,
  // so coming from View costs NO extra request. `select` picks one item out of the cached list.
  const { data: original } = useSuspenseQuery({
    ...tournamentsQuery(),
    select: (list) => list.find((tournament) => tournament.id === id),
  });
  const { mutateAsync } = useSaveTournament();

  return <TournamentEditor original={original} save={mutateAsync} />;
}
