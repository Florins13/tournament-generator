import type { GenericMatch } from '../../models/GenericMatch';
import { MatchBox } from '../MatchBox/MatchBox';
import styles from './Phase.module.css';

interface PhaseProps {
  matches: GenericMatch[];
  onMatchChange?: (match: GenericMatch) => void;
}

export function Phase({ matches, onMatchChange }: PhaseProps) {
  return (
    <div className={styles.phase}>
      {matches.map((match) => (
        <MatchBox key={match.id} match={match} onChange={onMatchChange} />
      ))}
    </div>
  );
}
