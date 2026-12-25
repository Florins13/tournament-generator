import { expect, test } from 'vite-plus/test';
import { createRoutesStub } from 'react-router';
import { render } from 'vitest-browser-react';
import { Nav } from './Nav';

test('links are relative to /home and highlight the active route', async () => {
  // NavLink needs a router around it, so createRoutesStub gives it a minimal one
  const Stub = createRoutesStub([
    {
      path: '/home',
      Component: Nav,
      children: [{ path: 'view' }, { path: 'new-tournament' }],
    },
  ]);
  const screen = await render(<Stub initialEntries={['/home/view']} />);

  const newTournament = screen.getByRole('link', { name: 'NEW_TOURNAMENT', exact: true });
  const viewAll = screen.getByRole('link', { name: 'VIEW_ALL', exact: true });

  await expect.element(newTournament).toHaveAttribute('href', '/home/new-tournament');
  await expect.element(viewAll).toHaveAttribute('href', '/home/view');
  await expect.element(viewAll).toHaveAttribute('aria-current', 'page');
  await expect.element(newTournament).not.toHaveAttribute('aria-current');
});
