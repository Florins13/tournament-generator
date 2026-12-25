import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { CommandLine } from '../../components/CommandLine/CommandLine';
import { ErrorWithRetry } from '../../components/ErrorWithRetry/ErrorWithRetry';
import { Loading } from '../../components/Loading/Loading';
import { tournamentsQuery, useSaveTournament } from '../../query/tournamentQueries';
import styles from './EditTournamentPage.module.css';
import { TournamentEditor } from './TournamentEditor';

export function EditTournamentPage() {
  const { id } = useParams();
  const tournamentId = Number(id);
  const { data, error, isPending, isError, refetch } = useQuery({
    ...tournamentsQuery(),
    select: (list) => list.find((tournament) => tournament.id === tournamentId),
  });
  const { mutateAsync: save } = useSaveTournament();

  return (
    <div className={styles.page}>
      <CommandLine cmd="edit" args={`tournament_id=${id}`} />
      {isPending ? (
        <Loading label="loading tournament" />
      ) : isError ? (
        <ErrorWithRetry error={error} onRetry={() => void refetch()} />
      ) : (
        <TournamentEditor key={id} original={data} save={save} />
      )}
    </div>
  );
}
