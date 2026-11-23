// ==========================================
// KEMHA B2B Ecommerce - Role Guard
// Checks user roles/permissions
// ==========================================

import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const authService = inject(AuthService);
  const requiredRoles = (route.data['roles'] as string[]) || [];

  // If no roles are required, allow access
  if (requiredRoles.length === 0) {
    return true;
  }

  const userRoles = authService.getUserRoles();
  const hasRequiredRole = requiredRoles.some((role) =>
    userRoles.includes(role)
  );

  if (hasRequiredRole) {
    return true;
  }

  return router.createUrlTree(['/unauthorized']);
};
