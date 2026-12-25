import { useState, useTransition } from 'react';
import { Bracket } from '../../components/Bracket/Bracket';
import type { GenericMatch } from '../../models/GenericMatch';
import type { Tournament } from '../../models/Tournament';
import styles from './EditTournamentPage.module.css';
import { replaceMatch } from './replaceMatch';

interface TournamentEditorProps {
  original: Tournament | undefined;
  save: (tournament: Tournament) => Promise<unknown>;
}

export function TournamentEditor({ original, save }: TournamentEditorProps) {
  // Editable copy of `original`; the page remounts this component (key) when the id changes.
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
        await save(draft);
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
