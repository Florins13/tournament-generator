import { useEffect, useRef, useState, useTransition } from 'react';
import { createTournament } from '../../api/tournaments';
import { CommandLine } from '../../components/CommandLine/CommandLine';
import { Bracket } from '../../components/Bracket/Bracket';
import type { GenericMatch } from '../../models/GenericMatch';
import type { NewTournament } from '../../models/NewTournament';
import { useTournaments } from '../../store/tournamentsContext';
import { replaceMatch } from '../EditTournament/replaceMatch';
import styles from './NewTournamentPage.module.css';
import { DEFAULT_PLAYERS, GAME_TYPE } from './defaults';
import { PlayersEditor } from './PlayersEditor';

export function NewTournamentPage() {
  const [players, setPlayers] = useState<string[]>(DEFAULT_PLAYERS);
  const [tournament, setTournament] = useState<NewTournament | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { refresh } = useTournaments();

  // A ref is a mutable box that survives re-renders WITHOUT causing one (like a class field).
  const abortRef = useRef<AbortController | null>(null);

  // `ngOnDestroy` + `unsubscribe()`: the function returned by an effect runs on unmount.
  useEffect(() => () => abortRef.current?.abort(), []);

  function handleGenerate() {
    abortRef.current?.abort(); // cancel a previous in-flight request (like switchMap)
    const controller = new AbortController();
    abortRef.current = controller;
    setRequestError(null);

    startTransition(async () => {
      try {
        const created = await createTournament(
          { gameType: GAME_TYPE, listOfPlayers: players },
          controller.signal,
        );
        setTournament(created);
        refresh(); // the cached list is stale now: "invalidate" it so View shows the new one
      } catch (error) {
        if (controller.signal.aborted) return; // unmounted or replaced: ignore
        setRequestError(error instanceof Error ? error.message : 'GENERATION_FAILED');
      }
    });
  }

  // Lifting state up: MatchBox reports a new match, the page replaces it in its own state.
  function handleMatchChange(updated: GenericMatch) {
    setTournament((current) => current && replaceMatch(current, updated));
  }

  return (
    <div className={styles.page}>
      <CommandLine cmd="create" args={`--type ${GAME_TYPE}`} />

      <PlayersEditor players={players} onPlayersChange={setPlayers} />

      <div className={styles.actions}>
        <button
          className={styles.createButton}
          type="button"
          onClick={handleGenerate}
          disabled={isPending}
        >
          {isPending ? '[ GENERATING… ]' : '[ GENERATE_TOURNAMENT ]'}
        </button>
      </div>
      {requestError && (
        <p className={styles.error} role="alert">
          {requestError}
        </p>
      )}

      {tournament && (
        <section className={styles.section}>
          <h3 className={styles.sectionLabel}>// GENERATED BRACKET</h3>
          <Bracket phases={tournament.phases} onMatchChange={handleMatchChange} />
        </section>
      )}
    </div>
  );
}
