import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { render } from 'vitest-browser-react';
import { TOKEN_STORAGE_KEY } from '../auth/token';
import { createRoutes } from './routes';

// Uses the REAL route config, but with in-memory history instead of the browser URL bar.
function renderAt(url: string) {
  const router = createMemoryRouter(createRoutes(), { initialEntries: [url] });
  return render(<RouterProvider router={router} />);
}

const validToken = `h.${btoa(JSON.stringify({ exp: Date.now() / 1000 + 3600 }))}.s`;

describe('routes', () => {
  // /home/* pages now fetch the tournament list through the store.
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
