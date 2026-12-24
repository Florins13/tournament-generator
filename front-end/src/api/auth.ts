import { apiFetch } from './http';

export interface Credentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

/** Was `LoginService.getUserFromLogin`. */
export function login(credentials: Credentials): Promise<LoginResponse> {
  return apiFetch<LoginResponse>('/login', {
    method: 'POST',
    body: credentials,
    headers: {
      Authorization: `Basic ${btoa(`${credentials.username}:${credentials.password}`)}`,
    },
  });
}

/** Was `RegisterService.registerUser`. */
export function register(user: Credentials & { email: string }): Promise<unknown> {
  return apiFetch('/registration', { method: 'POST', body: user });
}
