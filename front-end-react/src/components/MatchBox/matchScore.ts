import type { GenericMatch } from '../../models/GenericMatch';

export type ScoreField = 'resultOne' | 'resultTwo';

/** Returns a NEW match with the score set. Never mutates the input. */
export function withScore(
  match: GenericMatch,
  field: ScoreField,
  score: number | null,
): GenericMatch {
  return { ...match, [field]: score };
}

/** Was `MatchBoxComponent.checkIsMatchComplete`, but returns a copy instead of mutating. */
export function withCompletion(match: GenericMatch): GenericMatch {
  return { ...match, complete: match.resultOne != null && match.resultTwo != null };
}

/** `<input type="number">` gives a string: '' (empty) → null, otherwise a number. */
export function parseScore(raw: string): number | null {
  if (raw.trim() === '') return null;
  const score = Number(raw);
  return Number.isNaN(score) ? null : score;
}
