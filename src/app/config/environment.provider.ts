// ==========================================
// KEMHA B2B Ecommerce - Environment Provider
// Provider for environment configuration
// ==========================================

import { ENVIRONMENT_INITIALIZER, Provider } from '@angular/core';
import { environment } from '../../environments/environment';

/**
 * Provider to make environment configuration injectable throughout the app
 */
export const provideEnvironment = (): Provider[] => {
  return [
    {
      provide: 'ENVIRONMENT',
      useValue: environment,
    },
    {
      provide: ENVIRONMENT_INITIALIZER,
      useValue: () => {
        console.log('KEMHA App Initialized');
        console.log('Environment:', environment.production ? 'Production' : 'Development');
        console.log('API URL:', environment.apiUrl);
        console.log('Version:', environment.appVersion);
      },
      multi: true,
    },
  ];
};
