import { use } from 'react';
import { useParams } from 'react-router';
import { AsyncBoundary } from '../../components/AsyncBoundary/AsyncBoundary';
import { CommandLine } from '../../components/CommandLine/CommandLine';
import { useTournaments } from '../../store/tournamentsContext';
import styles from './EditTournamentPage.module.css';
import { TournamentEditor } from './TournamentEditor';

export function EditTournamentPage() {
  const { id } = useParams(); // ActivatedRoute.snapshot.paramMap.get('id')
  const { refresh } = useTournaments();

  return (
    <div className={styles.page}>
      <CommandLine cmd="edit" args={`tournament_id=${id}`} />
      <AsyncBoundary loadingLabel="loading tournament" onRetry={refresh}>
        {/*
          `key` = "a different id is a different component": React throws away the old
          instance (and the editor's draft state below it) instead of reusing it.
        */}
        <StoreTournamentEditor key={id} id={Number(id)} />
      </AsyncBoundary>
    </div>
  );
}

function StoreTournamentEditor({ id }: { id: number }) {
  const store = useTournaments();
  const original = use(store.tournaments).find((tournament) => tournament.id === id);
  return <TournamentEditor original={original} save={store.save} />;
}
