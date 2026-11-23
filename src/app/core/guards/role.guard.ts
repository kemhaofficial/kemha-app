// ==========================================
// KEMHA B2B Ecommerce - Role Guard
// Checks user roles/permissions
// ==========================================

import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const roleGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const requiredRoles = route.data['roles'] as string[] || [];

  // If no roles are required, allow access
  if (requiredRoles.length === 0) {
    return true;
  }

  // Get user roles
  const userRoles = getUserRoles();

  // Check if user has any of the required roles
  const hasRequiredRole = requiredRoles.some((role) =>
    userRoles.includes(role)
  );

  if (hasRequiredRole) {
    return true;
  }

  // Redirect to unauthorized page
  return router.createUrlTree(['/unauthorized']);
};

/**
 * Get user roles from token or localStorage
 * TODO: Replace with AuthService.getUserRoles() when available
 */
function getUserRoles(): string[] {
  const token = localStorage.getItem('kemha_auth_token');

  if (!token) {
    return [];
  }

  try {
    const tokenData = parseJWT(token);
    return tokenData?.roles || [];
  } catch (e) {
    return [];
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
