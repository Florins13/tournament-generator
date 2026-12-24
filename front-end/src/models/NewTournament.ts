import type { Phase } from './Phase';

/** Response of POST /genericTournament/createSinglePlayers (the Angular model said `matches`). */
export interface NewTournament {
  gameType: string;
  id: number;
  initialMatches: number;
  phases: Phase[];
  tournamentNumberPhases: number;
}
