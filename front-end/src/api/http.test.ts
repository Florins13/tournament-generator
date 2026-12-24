import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { TOKEN_STORAGE_KEY } from '../auth/token';
import { environment } from '../config/environment';
import { ApiError, apiFetch } from './http';

// Like Angular's `HttpTestingController`, but we simply replace the global `fetch`.
function mockFetch(response: Response) {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(response);
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

/** The headers `apiFetch` sent on the first call. */
const sentHeaders = (spy: ReturnType<typeof mockFetch>) =>
  spy.mock.calls[0][1]?.headers as Record<string, string>;

describe('apiFetch', () => {
  beforeEach(() => {
    // Node has no localStorage: provide a tiny in-memory one.
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('prefixes the API url and parses JSON', async () => {
    const spy = mockFetch(json([{ id: 1 }]));

    await expect(apiFetch('/things')).resolves.toEqual([{ id: 1 }]);
    expect(spy).toHaveBeenCalledWith(`${environment.apiUrl}/things`, expect.anything());
  });

  it('adds the Bearer token when one is stored (the interceptor)', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'abc');
    const spy = mockFetch(json({}));

    await apiFetch('/things');

    expect(sentHeaders(spy).Authorization).toBe('Bearer abc');
  });

  it('sends no Authorization header without a token', async () => {
    const spy = mockFetch(json({}));

    await apiFetch('/things');

    expect(sentHeaders(spy)).not.toHaveProperty('Authorization');
  });

  it('lets an explicit Authorization header win over the token', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'abc');
    const spy = mockFetch(json({}));

    await apiFetch('/login', { headers: { Authorization: 'Basic xyz' } });

    expect(sentHeaders(spy).Authorization).toBe('Basic xyz');
  });

  it('serializes the body as JSON', async () => {
    const spy = mockFetch(json({}));

    await apiFetch('/things', { method: 'POST', body: { name: 'x' } });

    const init = spy.mock.calls[0][1];
    expect(init?.method).toBe('POST');
    expect(init?.body).toBe('{"name":"x"}');
    expect(sentHeaders(spy)['Content-Type']).toBe('application/json');
  });

  it('throws ApiError with status and body on non-2xx', async () => {
    mockFetch(json({ message: 'nope' }, 401));

    const error = await apiFetch('/things').catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 401, body: { message: 'nope' } });
  });

  it('returns undefined for an empty body (204)', async () => {
    mockFetch(new Response(null, { status: 204 }));

    await expect(apiFetch('/things', { method: 'DELETE' })).resolves.toBeUndefined();
  });

  it('can be cancelled with an AbortSignal', async () => {
    const controller = new AbortController();
    controller.abort();
    vi.spyOn(globalThis, 'fetch').mockImplementation((_url, init) =>
      init?.signal?.aborted
        ? Promise.reject(new DOMException('Aborted', 'AbortError'))
        : Promise.resolve(json({})),
    );

    await expect(apiFetch('/things', { signal: controller.signal })).rejects.toThrow('Aborted');
  });
});
