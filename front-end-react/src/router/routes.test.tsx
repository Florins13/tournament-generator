import { afterEach, describe, expect, it } from 'vite-plus/test';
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
  afterEach(() => localStorage.clear());

  it('redirects /home/* to /login when there is no token (auth middleware)', async () => {
    const screen = await renderAt('/home/view');

    await expect.element(screen.getByRole('heading', { name: 'TOURNAMENT.GEN' })).toBeVisible();
  });

  it('renders the child page inside the home layout when the token is valid', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, validToken);
    const screen = await renderAt('/home/view');

    await expect.element(screen.getByRole('heading', { name: 'VIEW_ALL page' })).toBeVisible();
    await expect
      .element(screen.getByRole('link', { name: 'VIEW_ALL' }))
      .toHaveAttribute('aria-current', 'page');
  });

  it('passes the :id param to the edit page', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, validToken);
    const screen = await renderAt('/home/editTournament/42');

    await expect.element(screen.getByText('EDIT_TOURNAMENT page (id=42)')).toBeVisible();
  });

  it('redirects unknown URLs to /login', async () => {
    const screen = await renderAt('/does-not-exist');

    await expect.element(screen.getByRole('heading', { name: 'TOURNAMENT.GEN' })).toBeVisible();
  });
});
