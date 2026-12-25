import { useState, useTransition } from 'react';
import { Bracket } from '../../components/Bracket/Bracket';
import type { GenericMatch } from '../../models/GenericMatch';
import type { Tournament } from '../../models/Tournament';
import styles from './EditTournamentPage.module.css';
import { replaceMatch } from './replaceMatch';

interface TournamentEditorProps {
  /** `undefined` = the id wasn't found in the list. */
  original: Tournament | undefined;
  /** Persist the draft. Rejecting = failed save. (Context: `store.save`; TanStack: `mutateAsync`.) */
  save: (tournament: Tournament) => Promise<unknown>;
}

/** Pure UI + draft state. Where the data comes from, and how it's saved, is the parent's job. */
export function TournamentEditor({ original, save }: TournamentEditorProps) {
  // Local, editable COPY. Edits don't touch the shared store until SAVE.
  // (`useState(x)` only uses `x` on the first render. That's why the pages remount it with `key={id}`.)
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
