import { describe, expect, it } from 'vite-plus/test';
import { LegumeType, type Legume } from '../../models/Legume';
import { legumeStats, summarize } from './legumeStats';

const legume = (name: string, price: number): Legume => ({
  id: price,
  name,
  description: '',
  price,
  legumeType: LegumeType.LENTILS,
});

describe('legumeStats', () => {
  it('handles an empty list', () => {
    expect(legumeStats([])).toEqual({ count: 0, average: 0, totalValue: 0, mostExpensive: null });
  });

  it('computes count, average, total and the most expensive', () => {
    const stats = legumeStats([legume('a', 2), legume('b', 6), legume('c', 1)]);

    expect(stats).toMatchObject({ count: 3, average: 3, totalValue: 9 });
    expect(stats.mostExpensive?.name).toBe('b');
    expect(summarize(stats)).toBe('3 legumes | Avg: €3.00 | Top: b (€6)');
  });
});
