import { useState } from 'react';
import { describe, expect, it, vi } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import type { GenericMatch } from '../../models/GenericMatch';
import { MatchBox } from './MatchBox';

const match: GenericMatch = {
  id: 1,
  matchNumber: 1,
  playerOne: 'ana',
  playerTwo: null,
  resultOne: null,
  resultTwo: null,
  complete: false,
};

/** A parent that OWNS the state, the way the real pages will ("lifting state up"). */
function Harness({ onChange }: { onChange: (m: GenericMatch) => void }) {
  const [current, setCurrent] = useState(match);
  return (
    <MatchBox
      match={current}
      onChange={(updated) => {
        onChange(updated);
        setCurrent(updated);
      }}
    />
  );
}

describe('MatchBox', () => {
  it('shows TBD for a missing player', async () => {
    const screen = await render(<MatchBox match={match} />);

    await expect.element(screen.getByText('TBD')).toBeVisible();
  });

  it('is read-only without onChange', async () => {
    const screen = await render(<MatchBox match={match} />);

    await expect.element(screen.getByLabelText('ana score')).toHaveAttribute('readonly');
  });

  it('reports new match objects upward and never mutates the prop', async () => {
    const onChange = vi.fn();
    const screen = await render(<Harness onChange={onChange} />);

    await screen.getByLabelText('ana score').fill('3');

    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ resultOne: 3 }));
    expect(match.resultOne).toBeNull(); // the original object is untouched
    await expect.element(screen.getByLabelText('ana score')).toHaveValue(3);
  });

  it('locks both inputs once both scores are entered and focus leaves', async () => {
    const screen = await render(<Harness onChange={vi.fn()} />);

    await screen.getByLabelText('ana score').fill('3');
    await screen.getByLabelText('TBD score').fill('1');
    await screen.getByLabelText('ana score').click(); // blur the second input

    await expect.element(screen.getByLabelText('ana score')).toBeDisabled();
    await expect.element(screen.getByLabelText('TBD score')).toBeDisabled();
  });
});
