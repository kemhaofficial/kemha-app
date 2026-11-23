// ==========================================
// KEMHA B2B Ecommerce - Maintenance Guard
// Redirects during maintenance mode
// TO BE IMPLEMENTED IN STEP 2.4
// ==========================================

import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const maintenanceGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);

  // TODO: Implement maintenance mode check after config service is created
  // const configService = inject(ConfigService);
  // if (configService.isMaintenanceMode()) {
  //   return router.createUrlTree(['/maintenance']);
  // }
  // return true;

  // Placeholder: Allow access for now until config service is implemented
  console.log('MaintenanceGuard: Placeholder - allowing access for now');
  return true;
};
