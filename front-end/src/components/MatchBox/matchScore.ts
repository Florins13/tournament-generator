import type { GenericMatch } from '../../models/GenericMatch';

export type ScoreField = 'resultOne' | 'resultTwo';

export function withScore(
  match: GenericMatch,
  field: ScoreField,
  score: number | null,
): GenericMatch {
  return { ...match, [field]: score };
}

export function withCompletion(match: GenericMatch): GenericMatch {
  return { ...match, complete: match.resultOne != null && match.resultTwo != null };
}

export function parseScore(raw: string): number | null {
  if (raw.trim() === '') return null;
  const score = Number(raw);
  return Number.isNaN(score) ? null : score;
}
