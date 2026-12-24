import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { createRoutesStub } from 'react-router';
import { render } from 'vitest-browser-react';
import { TOKEN_STORAGE_KEY } from '../../auth/token';
import { LoginPage } from './LoginPage';

const Stub = createRoutesStub([
  { path: '/login', Component: LoginPage },
  { path: '/home/view', Component: () => <h2>HOME</h2> },
]);

const renderLogin = () => render(<Stub initialEntries={['/login']} />);

describe('LoginPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('shows required errors and does not call the API when fields are empty', async () => {
    const fetchSpy = vi.spyOn(window, 'fetch');
    const screen = await renderLogin();

    await screen.getByRole('button', { name: 'AUTHENTICATE' }).click();

    await expect.element(screen.getByText('USERNAME_REQUIRED')).toBeVisible();
    await expect.element(screen.getByText('PASSWORD_REQUIRED')).toBeVisible();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('stores the token and navigates to /home/view on success', async () => {
    vi.spyOn(window, 'fetch').mockResolvedValue(Response.json({ token: 'jwt' }));
    const screen = await renderLogin();

    await screen.getByLabelText('USERNAME').fill('ana');
    await screen.getByLabelText('PASSWORD').fill('pw');
    await screen.getByRole('button', { name: 'AUTHENTICATE' }).click();

    await expect.element(screen.getByRole('heading', { name: 'HOME' })).toBeVisible();
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('jwt');
  });

  it('shows INVALID_CREDENTIALS on 401 and keeps the username', async () => {
    vi.spyOn(window, 'fetch').mockResolvedValue(new Response(null, { status: 401 }));
    const screen = await renderLogin();

    await screen.getByLabelText('USERNAME').fill('ana');
    await screen.getByLabelText('PASSWORD').fill('wrong');
    await screen.getByRole('button', { name: 'AUTHENTICATE' }).click();

    await expect.element(screen.getByText('INVALID_CREDENTIALS')).toBeVisible();
    await expect.element(screen.getByLabelText('USERNAME')).toHaveValue('ana');
  });
});
