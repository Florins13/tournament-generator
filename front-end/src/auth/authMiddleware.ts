import { redirect, type MiddlewareFunction } from 'react-router';
import { getToken, isTokenValid } from './token';

export const authMiddleware: MiddlewareFunction = () => {
  const token = getToken();
  if (!token || !isTokenValid(token)) {
    throw redirect('/login');
  }
};
