import { describe, expect, it, vi } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import type { GenericMatch } from '../../models/GenericMatch';
import { Phase } from './Phase';

const makeMatch = (id: number, playerOne: string, playerTwo: string): GenericMatch => ({
  id,
  matchNumber: id,
  playerOne,
  playerTwo,
  resultOne: null,
  resultTwo: null,
  complete: false,
});

const matches = [makeMatch(1, 'ana', 'bob'), makeMatch(2, 'cid', 'dan')];

describe('Phase', () => {
  it('renders one MatchBox per match', async () => {
    const screen = await render(<Phase matches={matches} />);

    for (const player of ['ana', 'bob', 'cid', 'dan']) {
      await expect.element(screen.getByText(player)).toBeVisible();
    }
  });

  it('forwards changes with the id of the edited match', async () => {
    const onMatchChange = vi.fn();
    const screen = await render(<Phase matches={matches} onMatchChange={onMatchChange} />);

    await screen.getByLabelText('cid score').fill('5');

    expect(onMatchChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: 2, resultOne: 5 }),
    );
  });
});
