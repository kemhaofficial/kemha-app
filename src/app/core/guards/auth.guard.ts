// ==========================================
// KEMHA B2B Ecommerce - Auth Guard
// Protects authenticated routes
// TO BE IMPLEMENTED IN STEP 2.4
// ==========================================

import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);

  // TODO: Implement auth check logic after AuthService is created
  // const authService = inject(AuthService);
  // if (authService.isAuthenticated()) {
  //   return true;
  // }
  // return router.createUrlTree(['/login'], {
  //   queryParams: { returnUrl: state.url }
  // });

  // Placeholder: Allow access for now until auth is implemented
  console.log('AuthGuard: Placeholder - allowing access for now');
  return true;
};
