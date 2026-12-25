import type { GenericMatch } from '../../models/GenericMatch';
import type { Phase } from '../../models/Phase';

/**
 * Returns a NEW object where the match with `updated.id` is replaced (in every phase).
 * Generic, so it works for a saved `Tournament` and for a freshly created `NewTournament`.
 * Phases without that match are reused as-is (structural sharing), so the React Compiler can
 * skip re-rendering their MatchBoxes: same reference = nothing changed.
 */
export function replaceMatch<T extends { phases: Phase[] }>(
  tournament: T,
  updated: GenericMatch,
): T {
  return {
    ...tournament,
    phases: tournament.phases.map((phase) =>
      phase.matches.some((match) => match.id === updated.id)
        ? {
            ...phase,
            matches: phase.matches.map((match) => (match.id === updated.id ? updated : match)),
          }
        : phase,
    ),
  };
}
