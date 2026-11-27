// ==========================================
// KEMHA - Admin Guard
// Protects admin routes, requires valid admin key
// ==========================================

import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AdminService } from '../services/admin.service';

export const adminGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const adminService = inject(AdminService);

  if (adminService.isAuthenticated()) {
    return true;
  }

  // Redirect to admin login with return URL
  return router.createUrlTree(['/admin/login'], {
    queryParams: { returnUrl: state.url },
  });
};
