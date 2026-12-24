import type { GenericMatch } from '../../models/GenericMatch';
import styles from './MatchBox.module.css';
import { parseScore, withCompletion, withScore, type ScoreField } from './matchScore';

interface MatchBoxProps {
  match: GenericMatch;
  /**
   * Called with a NEW match object whenever a score changes (Angular mutated `game()` via ngModel).
   * Omit it to render a read-only box.
   */
  onChange?: (match: GenericMatch) => void;
}

export function MatchBox({ match, onChange }: MatchBoxProps) {
  const readOnly = !onChange;

  function renderRow(player: string | null | undefined, field: ScoreField) {
    const name = player ?? 'TBD';
    return (
      <div className={styles.row}>
        <span className={styles.player}>{name}</span>
        <input
          className={styles.score}
          type="number"
          aria-label={`${name} score`}
          // Controlled: the value always comes from props, so the parent's state is the truth.
          value={match[field] ?? ''}
          readOnly={readOnly}
          disabled={match.complete}
          onChange={(event) => onChange?.(withScore(match, field, parseScore(event.target.value)))}
          onBlur={() => onChange?.(withCompletion(match))}
        />
      </div>
    );
  }

  return (
    <div className={styles.matchBox}>
      {renderRow(match.playerOne, 'resultOne')}
      <div className={styles.divider} />
      {renderRow(match.playerTwo, 'resultTwo')}
    </div>
  );
}
