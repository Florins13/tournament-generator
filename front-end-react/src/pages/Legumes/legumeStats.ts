import type { Legume } from '../../models/Legume';

export interface LegumeStats {
  count: number;
  average: number;
  totalValue: number;
  mostExpensive: Legume | null;
}

/** All four Angular `computed()`s in one pure function. */
export function legumeStats(legumes: Legume[]): LegumeStats {
  const totalValue = legumes.reduce((sum, legume) => sum + legume.price, 0);
  return {
    count: legumes.length,
    average: legumes.length === 0 ? 0 : totalValue / legumes.length,
    totalValue,
    mostExpensive: legumes.reduce<Legume | null>(
      (max, legume) => (max === null || legume.price > max.price ? legume : max),
      null,
    ),
  };
}

export function summarize(stats: LegumeStats): string {
  const top = stats.mostExpensive;
  return `${stats.count} legumes | Avg: €${stats.average.toFixed(2)} | Top: ${top?.name ?? 'N/A'} (€${top?.price ?? 0})`;
}
