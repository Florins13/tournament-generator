import { afterEach, expect, test, vi } from 'vite-plus/test';
import { createRoutesStub } from 'react-router';
import { render } from 'vitest-browser-react';
import { HomeLayout } from './HomeLayout';

afterEach(() => vi.restoreAllMocks());

test('renders the matched child route inside <main> (Outlet)', async () => {
  // The layout's TournamentsProvider starts fetching the list immediately.
  vi.spyOn(window, 'fetch').mockImplementation(() => Promise.resolve(Response.json([])));
  const Stub = createRoutesStub([
    {
      path: '/home',
      Component: HomeLayout,
      children: [{ path: 'view', Component: () => <p>child page</p> }],
    },
  ]);
  const screen = await render(<Stub initialEntries={['/home/view']} />);

  await expect.element(screen.getByRole('main').getByText('child page')).toBeVisible();
  await expect.element(screen.getByRole('navigation')).toBeVisible();
});
