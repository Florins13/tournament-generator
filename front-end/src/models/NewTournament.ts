import type { Phase } from './Phase';

export interface NewTournament {
  gameType: string;
  id: number;
  initialMatches: number;
  phases: Phase[];
  tournamentNumberPhases: number;
}
