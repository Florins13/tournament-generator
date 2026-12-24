import { useEffect, useRef, useState, useTransition, type SubmitEvent } from 'react';
import { createTournament } from '../../api/tournaments';
import { CommandLine } from '../../components/CommandLine/CommandLine';
import { MatchBox } from '../../components/MatchBox/MatchBox';
import type { GenericMatch } from '../../models/GenericMatch';
import type { NewTournament } from '../../models/NewTournament';
import { useTournaments } from '../../store/tournamentsContext';
import styles from './NewTournamentPage.module.css';

const GAME_TYPE = 'POOL';
const DEFAULT_PLAYERS = ['Nuno', 'Andre', 'Florin', 'Francisco', 'Tiago', 'Ze', 'Luis', 'Daniel'];

export function NewTournamentPage() {
  const [players, setPlayers] = useState<string[]>(DEFAULT_PLAYERS);
  const [playerName, setPlayerName] = useState('');
  const [playerError, setPlayerError] = useState<string | null>(null);
  const [tournament, setTournament] = useState<NewTournament | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { refresh } = useTournaments();

  // A ref is a mutable box that survives re-renders WITHOUT causing one (like a class field).
  const abortRef = useRef<AbortController | null>(null);

  // `ngOnDestroy` + `unsubscribe()`: the function returned by an effect runs on unmount.
  useEffect(() => () => abortRef.current?.abort(), []);

  // A <form> gives "Enter adds a player" for free: no `(keyup.enter)` needed.
  function handleAddPlayer(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = playerName.trim();
    if (!name) return;
    if (players.includes(name)) {
      setPlayerError('PLAYER_ALREADY_ADDED');
      return;
    }
    setPlayers([...players, name]); // new array, never `players.push(name)`
    setPlayerName('');
    setPlayerError(null);
  }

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
    setTournament(
      (current) =>
        current && {
          ...current,
          matches: current.matches.map((match) => (match.id === updated.id ? updated : match)),
        },
    );
  }

  return (
    <div className={styles.page}>
      <CommandLine cmd="create" args={`--type ${GAME_TYPE}`} />

      <section className={styles.section}>
        <h3 className={styles.sectionLabel}>// ADD PLAYERS</h3>
        <form className={styles.playerForm} onSubmit={handleAddPlayer}>
          <span className={styles.inputPrefix} aria-hidden="true">
            ▶
          </span>
          <input
            className={styles.input}
            type="text"
            placeholder="player name"
            aria-label="player name"
            value={playerName}
            onChange={(event) => setPlayerName(event.target.value)}
          />
          <button className={styles.inlineButton} type="submit">
            [ ADD ]
          </button>
        </form>
        {playerError && (
          <p className={styles.error} role="alert">
            {playerError}
          </p>
        )}

        {players.length > 0 && (
          <ul className={styles.playerList} aria-label="players">
            {players.map((player, index) => (
              // Names are unique (enforced above), so they make a stable key.
              <li key={player} className={styles.playerTag}>
                <span className={styles.playerIndex}>{String(index + 1).padStart(2, '0')}</span>
                <span>{player}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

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
          <h3 className={styles.sectionLabel}>// GENERATED MATCHES</h3>
          <div className={styles.matchesGrid}>
            {tournament.matches.map((match) => (
              <MatchBox key={match.id} match={match} onChange={handleMatchChange} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
