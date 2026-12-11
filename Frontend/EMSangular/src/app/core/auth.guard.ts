import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from './auth.service';

// Usage in routes: canActivate: [authGuard], data: { roles: ['admin', 'manager'] }
// Without `roles`, any logged-in user can open the page.
export const authGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isLoggedIn()) {
    return router.parseUrl('/login');
  }

  const allowedRoles: string[] | undefined = route.data['roles'];
  if (allowedRoles && !allowedRoles.includes(authService.getRole()!)) {
    return router.parseUrl(authService.getHomePage());
  }

  return true;
};
