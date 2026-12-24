import { getToken } from '../auth/token';
import { environment } from '../config/environment';

/**
 * Thrown for any non-2xx response, the same way HttpClient errors with an `HttpErrorResponse`.
 * (Plain fields instead of constructor parameter properties: `erasableSyntaxOnly` forbids them.)
 */
export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, statusText: string, body: unknown) {
    super(`HTTP ${status} ${statusText}`);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

export interface ApiOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  /** Any value: serialized to JSON (HttpClient does this for you). */
  body?: unknown;
  headers?: Record<string, string>;
  /** Cancels the request (replaces `unsubscribe()`). */
  signal?: AbortSignal;
}

/**
 * Replaces Angular's `HttpClient` + `authInterceptor` in one function:
 * - prefixes `environment.apiUrl`
 * - sends/parses JSON
 * - adds `Authorization: Bearer <token>` (the interceptor's job)
 * - throws `ApiError` on non-2xx (plain `fetch` does NOT do that)
 */
export async function apiFetch<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { method = 'GET', body, headers = {}, signal } = options;

  const token = getToken();
  const finalHeaders: Record<string, string> = {
    Accept: 'application/json',
    // An explicit Authorization header (e.g. Basic auth for login) wins over the token.
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...headers,
  };

  const response = await fetch(`${environment.apiUrl}${path}`, {
    method,
    headers: finalHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  const data = await parseBody(response);
  if (!response.ok) {
    throw new ApiError(response.status, response.statusText, data);
  }
  return data as T;
}

/** JSON when the server says so, text otherwise, `undefined` for empty bodies (e.g. 204). */
async function parseBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return undefined;
  const isJson = response.headers.get('Content-Type')?.includes('application/json');
  return isJson ? JSON.parse(text) : text;
}
