import type { GenericMatch } from '../../models/GenericMatch';
import type { Phase as PhaseModel } from '../../models/Phase';
import { Phase } from '../Phase/Phase';
import styles from './Bracket.module.css';

interface BracketProps {
  phases: PhaseModel[];
  /** Omit for a read-only bracket (View). */
  onMatchChange?: (match: GenericMatch) => void;
}

/** All phases side by side: the markup View and Edit both repeated in Angular. */
export function Bracket({ phases, onMatchChange }: BracketProps) {
  return (
    <div className={styles.phasesRow}>
      {phases.map((phase, index) => (
        <div key={phase.id} className={styles.phaseCol}>
          <div className={styles.phaseLabel}>// phase_{index + 1}</div>
          <Phase matches={phase.matches} onMatchChange={onMatchChange} />
        </div>
      ))}
    </div>
  );
}
