import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { createRoutesStub } from 'react-router';
import { render } from 'vitest-browser-react';
import { RegisterPage } from './RegisterPage';

const Stub = createRoutesStub([{ path: '/register', Component: RegisterPage }]);
const renderRegister = () => render(<Stub initialEntries={['/register']} />);

describe('RegisterPage', () => {
  afterEach(() => vi.restoreAllMocks());

  it('shows an error only after the field is touched (blur)', async () => {
    const screen = await renderRegister();
    const username = screen.getByLabelText('USERNAME');

    await expect.element(screen.getByText('USERNAME_REQUIRED')).not.toBeInTheDocument();

    await username.click();
    await screen.getByLabelText('EMAIL').click(); // moving focus away = blur

    await expect.element(screen.getByText('USERNAME_REQUIRED')).toBeVisible();
  });

  it('shows PASSWORDS_DO_NOT_MATCH and does not submit', async () => {
    const fetchSpy = vi.spyOn(window, 'fetch');
    const screen = await renderRegister();

    await screen.getByLabelText('USERNAME').fill('ana');
    await screen.getByLabelText('EMAIL').fill('ana@mail.com');
    await screen.getByLabelText('PASSWORD', { exact: true }).fill('one');
    await screen.getByLabelText('CONFIRM PASSWORD').fill('two');
    await screen.getByRole('button', { name: 'CREATE_ACCOUNT' }).click();

    await expect.element(screen.getByText('PASSWORDS_DO_NOT_MATCH')).toBeVisible();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('posts the user (without confirmPassword) and shows success', async () => {
    const fetchSpy = vi.spyOn(window, 'fetch').mockResolvedValue(new Response(null));
    const screen = await renderRegister();

    await screen.getByLabelText('USERNAME').fill('ana');
    await screen.getByLabelText('EMAIL').fill('ana@mail.com');
    await screen.getByLabelText('PASSWORD', { exact: true }).fill('pw');
    await screen.getByLabelText('CONFIRM PASSWORD').fill('pw');
    await screen.getByRole('button', { name: 'CREATE_ACCOUNT' }).click();

    await expect
      .element(screen.getByRole('status'))
      .toHaveTextContent('ACCOUNT_CREATED. You can sign in now.');
    const body: unknown = JSON.parse(fetchSpy.mock.calls[0][1]?.body as string);
    expect(body).toEqual({ username: 'ana', email: 'ana@mail.com', password: 'pw' });
  });
});
