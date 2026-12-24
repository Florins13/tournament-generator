import type { GenericMatch } from '../../models/GenericMatch';
import { MatchBox } from '../MatchBox/MatchBox';
import styles from './Phase.module.css';

interface PhaseProps {
  matches: GenericMatch[];
  /** Forwarded to every MatchBox. Omit for a read-only phase. */
  onMatchChange?: (match: GenericMatch) => void;
}

/** One column of the bracket. */
export function Phase({ matches, onMatchChange }: PhaseProps) {
  return (
    <div className={styles.phase}>
      {/* @for (match of matches; track match.id) */}
      {matches.map((match) => (
        <MatchBox key={match.id} match={match} onChange={onMatchChange} />
      ))}
    </div>
  );
}
