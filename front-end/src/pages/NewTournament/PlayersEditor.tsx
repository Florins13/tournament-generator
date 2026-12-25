import { useState, type SubmitEvent } from 'react';
import styles from './NewTournamentPage.module.css';

interface PlayersEditorProps {
  players: string[];
  onPlayersChange: (players: string[]) => void;
}

/**
 * The "add players" form, shared by the Context and the TanStack Query versions of the page.
 * The page owns `players`; this component owns only the text box and its error.
 */
export function PlayersEditor({ players, onPlayersChange }: PlayersEditorProps) {
  const [playerName, setPlayerName] = useState('');
  const [playerError, setPlayerError] = useState<string | null>(null);

  // A <form> gives "Enter adds a player" for free: no `(keyup.enter)` needed.
  function handleAddPlayer(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = playerName.trim();
    if (!name) return;
    if (players.includes(name)) {
      setPlayerError('PLAYER_ALREADY_ADDED');
      return;
    }
    onPlayersChange([...players, name]); // new array, never `players.push(name)`
    setPlayerName('');
    setPlayerError(null);
  }

  return (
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
  );
}
