import { describe, expect, it } from 'vite-plus/test';
import { isTokenValid } from './token';

// Builds a fake JWT: header.payload.signature (only the payload matters here)
function fakeJwt(payload: object): string {
  return `header.${btoa(JSON.stringify(payload))}.signature`;
}

describe('isTokenValid', () => {
  const now = Date.UTC(2026, 0, 1); // fixed "now" keeps the test deterministic
  const nowSeconds = now / 1000;

  it('accepts a token that has not expired yet', () => {
    expect(isTokenValid(fakeJwt({ exp: nowSeconds + 60 }), now)).toBe(true);
  });

  it('rejects an expired token', () => {
    expect(isTokenValid(fakeJwt({ exp: nowSeconds - 1 }), now)).toBe(false);
  });

  it('rejects a malformed token', () => {
    expect(isTokenValid('not-a-jwt', now)).toBe(false);
  });
});
