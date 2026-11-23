// ==========================================
// KEMHA B2B Ecommerce - Maintenance Guard
// Redirects during maintenance mode
// ==========================================

import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { getEnvironment } from '../../config/app.config';
import { AuthService } from '../services/auth.service';

export const maintenanceGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const authService = inject(AuthService);
  const env = getEnvironment();

  // Check if maintenance mode is enabled
  if (env.maintenance.enabled) {
    // Allow access to maintenance page itself
    if (state.url === '/maintenance') {
      return true;
    }

    // Allow admins to access during maintenance
    if (authService.isAdmin()) {
      return true;
    }

    // Redirect to maintenance page
    return router.createUrlTree(['/maintenance']);
  }

  return true;
};
