import { useState } from 'react';
import { Bracket } from '../../components/Bracket/Bracket';
import { CommandLine } from '../../components/CommandLine/CommandLine';
import type { GenericMatch } from '../../models/GenericMatch';
import type { NewTournament } from '../../models/NewTournament';
import { useCreateTournament } from '../../query/tournamentQueries';
import { replaceMatch } from '../EditTournament/replaceMatch';
import { DEFAULT_PLAYERS, GAME_TYPE } from './defaults';
import styles from './NewTournamentPage.module.css';
import { PlayersEditor } from './PlayersEditor';

export function NewTournamentPage() {
  const [players, setPlayers] = useState<string[]>(DEFAULT_PLAYERS);
  const createMutation = useCreateTournament();
  // Score edits are local; they override the generated bracket until the next GENERATE.
  const [edited, setEdited] = useState<NewTournament | null>(null);
  const tournament = edited ?? createMutation.data;

  function handleGenerate() {
    setEdited(null);
    createMutation.mutate({ gameType: GAME_TYPE, listOfPlayers: players });
  }

  function handleMatchChange(updated: GenericMatch) {
    if (tournament) setEdited(replaceMatch(tournament, updated));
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
          disabled={createMutation.isPending}
        >
          {createMutation.isPending ? '[ GENERATING… ]' : '[ GENERATE_TOURNAMENT ]'}
        </button>
      </div>
      {createMutation.isError && (
        <p className={styles.error} role="alert">
          {createMutation.error.message}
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
