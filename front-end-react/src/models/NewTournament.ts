import type { GenericMatch } from './GenericMatch';

export interface NewTournament {
  gameType: string;
  id: number;
  initialMatches: number;
  matches: GenericMatch[];
  tournamentNumberPhases: number;
}
