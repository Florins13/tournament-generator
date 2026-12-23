import { expect, test } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import { Nav } from './Nav';

test('links to the tournament pages', async () => {
  const screen = await render(<Nav />);

  await expect
    .element(screen.getByRole('link', { name: 'NEW_TOURNAMENT' }))
    .toHaveAttribute('href', '/home/new-tournament');
  await expect
    .element(screen.getByRole('link', { name: 'VIEW_ALL' }))
    .toHaveAttribute('href', '/home/view');
});
