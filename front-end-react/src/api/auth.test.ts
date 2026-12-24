import { afterEach, expect, it, vi } from 'vite-plus/test';
import { login } from './auth';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('login POSTs the credentials with a Basic auth header', async () => {
  vi.stubGlobal('localStorage', { getItem: () => null });
  const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ token: 't' }));

  await expect(login({ username: 'ana', password: 'pw' })).resolves.toEqual({ token: 't' });

  const [url, init = {}] = spy.mock.calls[0];
  const headers = init.headers as Record<string, string>;
  expect(url).toMatch(/\/login$/);
  expect(init.method).toBe('POST');
  expect(headers.Authorization).toBe(`Basic ${btoa('ana:pw')}`);
});
