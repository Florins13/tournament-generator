import type { GenericMatch } from '../../models/GenericMatch';
import styles from './MatchBox.module.css';
import { parseScore, withCompletion, withScore, type ScoreField } from './matchScore';

interface MatchBoxProps {
  match: GenericMatch;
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
