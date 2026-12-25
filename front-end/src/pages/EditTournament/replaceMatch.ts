import type { GenericMatch } from '../../models/GenericMatch';
import type { Phase } from '../../models/Phase';

export function replaceMatch<T extends { phases: Phase[] }>(
  tournament: T,
  updated: GenericMatch,
): T {
  return {
    ...tournament,
    phases: tournament.phases.map((phase) => ({
      ...phase,
      matches: phase.matches.map((match) => (match.id === updated.id ? updated : match)),
    })),
  };
}
