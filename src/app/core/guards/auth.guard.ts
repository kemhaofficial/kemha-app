// ==========================================
// KEMHA B2B Ecommerce - Auth Guard
// Protects authenticated routes
// ==========================================

import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);

  // Check if user is authenticated
  const isAuthenticated = checkAuthentication();

  if (isAuthenticated) {
    return true;
  }

  // Redirect to login with return URL
  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url },
  });
};

/**
 * Check if user is authenticated
 * TODO: Replace with AuthService.isAuthenticated() when available
 */
function checkAuthentication(): boolean {
  // For now, check localStorage for auth token
  const token = localStorage.getItem('kemha_auth_token');

  if (!token) {
    return false;
  }

  // Check if token is not expired (if token has expiry info)
  try {
    const tokenData = parseJWT(token);
    if (tokenData && tokenData.exp) {
      const now = Math.floor(Date.now() / 1000);
      return tokenData.exp > now;
    }
  } catch (e) {
    // If token parsing fails, consider it invalid
    return false;
  }

  return true;
}

/**
 * Parse JWT token (without verification)
 * Only used to check expiry for client-side validation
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
