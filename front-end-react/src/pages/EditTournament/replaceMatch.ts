import type { GenericMatch } from '../../models/GenericMatch';
import type { Tournament } from '../../models/Tournament';

/** Returns a NEW tournament where the match with `updated.id` is replaced (in every phase). */
export function replaceMatch(tournament: Tournament, updated: GenericMatch): Tournament {
  return {
    ...tournament,
    phases: tournament.phases.map((phase) => ({
      ...phase,
      matches: phase.matches.map((match) => (match.id === updated.id ? updated : match)),
    })),
  };
}
