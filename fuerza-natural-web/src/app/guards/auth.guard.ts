import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.services';

export const authGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated() && authService.isAdmin() && !authService.isSuspended()) {
    return true;
  }

  authService.clearLocalSession();
  router.navigate(['/']);
  return false;
};
