// ==========================================
// KEMHA B2B Ecommerce - Maintenance Guard
// Redirects during maintenance mode
// ==========================================

import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { getEnvironment } from '../../config/app.config';

export const maintenanceGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const env = getEnvironment();

  // Check if maintenance mode is enabled
  if (env.maintenance.enabled) {
    // Allow access to maintenance page itself
    if (state.url === '/maintenance') {
      return true;
    }

    // Redirect to maintenance page
    return router.createUrlTree(['/maintenance']);
  }

  // Check if user is admin (admins can access during maintenance)
  const isAdmin = checkIsAdmin();

  if (isAdmin) {
    return true;
  }

  return true;
};

/**
 * Check if current user is admin
 * TODO: Replace with AuthService.isAdmin() when available
 */
function checkIsAdmin(): boolean {
  const token = localStorage.getItem('kemha_auth_token');

  if (!token) {
    return false;
  }

  try {
    const tokenData = parseJWT(token);
    const roles = tokenData?.roles || [];
    return roles.includes('admin') || roles.includes('superadmin');
  } catch (e) {
    return false;
  }
}

/**
 * Parse JWT token (without verification)
 * Only used to extract roles for client-side validation
 */
function parseJWT(token: string): any {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}
