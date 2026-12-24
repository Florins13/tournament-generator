export const TOKEN_STORAGE_KEY = 'authenticationData';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

/** A JWT is valid if its payload can be decoded and `exp` (seconds) is not in the past. */
export function isTokenValid(token: string, nowMs: number = Date.now()): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return Math.floor(nowMs / 1000) <= payload.exp;
  } catch {
    return false;
  }
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}
