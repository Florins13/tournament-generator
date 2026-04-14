import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const token = localStorage.getItem('authenticationData');

  if (token && isTokenValid(token)) {
    return true;
  }

  return router.createUrlTree(['/login']);
};

function isTokenValid(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return Math.floor(Date.now() / 1000) <= payload.exp;
  } catch {
    return false;
  }
}
