import { redirect, type MiddlewareFunction } from 'react-router';
import { getToken, isTokenValid } from './token';

/**
 * Equivalent of Angular's `CanActivateFn` guard.
 * Runs before every navigation into the route (and its children).
 * Throwing a `redirect` cancels the navigation and goes to /login instead.
 */
export const authMiddleware: MiddlewareFunction = () => {
  const token = getToken();
  if (!token || !isTokenValid(token)) {
    throw redirect('/login');
  }
};
