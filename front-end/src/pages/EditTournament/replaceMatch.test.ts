import { describe, expect, it } from 'vite-plus/test';
import type { GenericMatch } from '../../models/GenericMatch';
import type { Tournament } from '../../models/Tournament';
import { replaceMatch } from './replaceMatch';

const match = (id: number): GenericMatch => ({
  id,
  matchNumber: id,
  playerOne: 'a',
  playerTwo: 'b',
  resultOne: null,
  resultTwo: null,
  complete: false,
});

const tournament: Tournament = {
  id: 1,
  gameType: 'POOL',
  initialMatches: 2,
  totalMatches: 3,
  matchesAsList: [],
  phases: [
    { id: 10, status: 'OPEN', matches: [match(1), match(2)] },
    { id: 11, status: 'OPEN', matches: [match(3)] },
  ],
};

describe('replaceMatch', () => {
  it('replaces the match with the same id and leaves the original untouched', () => {
    const updated = { ...match(2), resultOne: 5 };

    const result = replaceMatch(tournament, updated);

    expect(result.phases[0].matches[1]).toBe(updated);
    expect(tournament.phases[0].matches[1].resultOne).toBeNull(); // immutable
  });

  it('keeps unchanged phases and matches by reference', () => {
    const result = replaceMatch(tournament, { ...match(3), complete: true });

    expect(result.phases[0]).toBe(tournament.phases[0]);
    expect(result.phases[0].matches[0]).toBe(tournament.phases[0].matches[0]);
    expect(result.phases[1].matches[0].complete).toBe(true);
  });
});
