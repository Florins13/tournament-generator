import { use, useState, useTransition } from 'react';
import { useParams } from 'react-router';
import { AsyncBoundary } from '../../components/AsyncBoundary/AsyncBoundary';
import { Bracket } from '../../components/Bracket/Bracket';
import { CommandLine } from '../../components/CommandLine/CommandLine';
import type { GenericMatch } from '../../models/GenericMatch';
import { useTournaments } from '../../store/tournamentsContext';
import styles from './EditTournamentPage.module.css';
import { replaceMatch } from './replaceMatch';

export function EditTournamentPage() {
  const { id } = useParams(); // ActivatedRoute.snapshot.paramMap.get('id')
  const { refresh } = useTournaments();

  return (
    <div className={styles.page}>
      <CommandLine cmd="edit" args={`tournament_id=${id}`} />
      <AsyncBoundary loadingLabel="loading tournament" onRetry={refresh}>
        {/*
          `key` = "a different id is a different component": React throws away the old
          instance (and its draft state) instead of reusing it for the new tournament.
        */}
        <TournamentEditor key={id} id={Number(id)} />
      </AsyncBoundary>
    </div>
  );
}

function TournamentEditor({ id }: { id: number }) {
  const store = useTournaments();
  const original = use(store.tournaments).find((tournament) => tournament.id === id);

  // Local, editable COPY. Edits don't touch the shared store until SAVE.
  // (`useState(x)` only uses `x` on the first render. That's why the `key` above matters.)
  const [draft, setDraft] = useState(original);
  const [result, setResult] = useState<'idle' | 'saved' | 'error'>('idle');
  const [isPending, startTransition] = useTransition();

  if (!draft) {
    return (
      <p className={styles.error} role="alert">
        TOURNAMENT_NOT_FOUND
      </p>
    );
  }

  function handleMatchChange(updated: GenericMatch) {
    setDraft((current) => current && replaceMatch(current, updated));
    setResult('idle');
  }

  function handleSave() {
    if (!draft) return;
    startTransition(async () => {
      try {
        await store.save(draft);
        setResult('saved');
      } catch {
        setResult('error');
      }
    });
  }

  return (
    <>
      <div className={styles.body}>
        <Bracket phases={draft.phases} onMatchChange={handleMatchChange} />
      </div>
      <div className={styles.actions}>
        <button
          className={styles.saveButton}
          type="button"
          onClick={handleSave}
          disabled={isPending}
        >
          {isPending ? '[ SAVING… ]' : '[ SAVE_CHANGES ]'}
        </button>
        {result === 'saved' && (
          <span className={styles.saved} role="status">
            SAVED
          </span>
        )}
        {result === 'error' && (
          <span className={styles.error} role="alert">
            SAVE_FAILED
          </span>
        )}
      </div>
    </>
  );
}
