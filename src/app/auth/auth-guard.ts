import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './auth';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(Auth);
  const router = inject(Router);
  const isLoggedIn = authService.isLoggedIn();
  const userRole = authService.getCurrentUserRole(); // 'admin' | 'employee' | 'customer'

  if (!isLoggedIn) {
    router.navigate(['/login']);
    return false;
  }

  // Only allow admin to access guarded routes (like /admin)
  if (userRole !== 'admin') {
    router.navigate(['/']);
    return false;
  }

  return true;
};
