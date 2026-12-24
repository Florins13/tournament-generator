import { describe, expect, it } from 'vite-plus/test';
import type { GenericMatch } from '../../models/GenericMatch';
import { parseScore, withCompletion, withScore } from './matchScore';

const match: GenericMatch = {
  id: 1,
  matchNumber: 1,
  playerOne: 'ana',
  playerTwo: 'bob',
  resultOne: null,
  resultTwo: null,
  complete: false,
};

describe('matchScore', () => {
  it('withScore returns a new object and leaves the original untouched', () => {
    const updated = withScore(match, 'resultOne', 3);

    expect(updated).not.toBe(match);
    expect(updated.resultOne).toBe(3);
    expect(match.resultOne).toBeNull();
  });

  it('withCompletion marks the match complete only when both scores exist', () => {
    expect(withCompletion({ ...match, resultOne: 2 }).complete).toBe(false);
    expect(withCompletion({ ...match, resultOne: 2, resultTwo: 0 }).complete).toBe(true);
  });

  it('parseScore turns empty input into null', () => {
    expect(parseScore('')).toBeNull();
    expect(parseScore('  ')).toBeNull();
    expect(parseScore('7')).toBe(7);
  });
});
