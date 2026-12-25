import { QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { render } from 'vitest-browser-react';
import { TOKEN_STORAGE_KEY } from '../auth/token';
import { createTestQueryClient } from '../query/testUtils';
import { createRoutes } from './routes';

function renderAt(url: string) {
  const router = createMemoryRouter(createRoutes(), { initialEntries: [url] });
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

const validToken = `h.${btoa(JSON.stringify({ exp: Date.now() / 1000 + 3600 }))}.s`;

describe('routes', () => {
  beforeEach(() => {
    vi.spyOn(window, 'fetch').mockImplementation(() => Promise.resolve(Response.json([])));
  });
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('redirects /home/* to /login when there is no token (auth middleware)', async () => {
    const screen = await renderAt('/home/view');

    await expect.element(screen.getByRole('heading', { name: 'TOURNAMENT.GEN' })).toBeVisible();
  });

  it('renders the child page inside the home layout when the token is valid', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, validToken);
    const screen = await renderAt('/home/view');

    await expect
      .element(screen.getByRole('heading', { name: /ls.*\.\/tournaments/ }))
      .toBeVisible();
    await expect
      .element(screen.getByRole('link', { name: 'VIEW_ALL', exact: true }))
      .toHaveAttribute('aria-current', 'page');
  });

  it('passes the :id param to the edit page', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, validToken);
    const screen = await renderAt('/home/editTournament/42');

    await expect.element(screen.getByRole('heading', { name: /tournament_id=42/ })).toBeVisible();
  });

  it('redirects unknown URLs to /login', async () => {
    const screen = await renderAt('/does-not-exist');

    await expect.element(screen.getByRole('heading', { name: 'TOURNAMENT.GEN' })).toBeVisible();
  });
});
