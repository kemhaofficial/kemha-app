// ==========================================
// KEMHA B2B Ecommerce - App Configuration
// Provider functions for application configuration
// ==========================================

import { ApplicationConfig, inject, Provider } from '@angular/core';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi, withXsrfProtection } from '@angular/common/http';
import { provideClientHydration } from '@angular/platform-browser';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideBrowserGlobalErrorListeners } from '@angular/core';
import { providePrimeNG } from 'primeng/config';

// Import environment providers
import { provideEnvironment } from './environment.provider';

// Import routes
import { routes } from '../app.routes';

// ==========================================
// Configuration Providers
// ==========================================

/**
 * Core application configuration providers
 */
export const coreProviders: Provider[] = [
  provideBrowserGlobalErrorListeners(),
  provideHttpClient(withInterceptorsFromDi(), withXsrfProtection()),
  provideClientHydration(),
  provideAnimationsAsync(),
];

/**
 * Router configuration providers
 */
export const routerProviders: Provider[] = [
  provideRouter(
    routes,
    withComponentInputBinding(),
    withViewTransitions(),
  ),
];

/**
 * PrimeNG configuration providers
 * Configured for dark theme matching the KEMHA design system
 */
export const primeNgProviders: Provider[] = [
  providePrimeNG({
    theme: {
      preset: 'aura',
      options: {
        darkModeSelector: '.dark-mode',
        cssLayer: false,
      },
    },
  }),
];

/**
 * Environment configuration providers
 */
export const environmentProviders: Provider[] = [
  ...provideEnvironment(),
];

// ==========================================
// Application Config
// ==========================================

/**
 * Main application configuration
 * Combines all provider functions into a single ApplicationConfig
 */
export const appConfig: ApplicationConfig = {
  providers: [
    ...coreProviders,
    ...routerProviders,
    ...primeNgProviders,
    ...environmentProviders,
  ],
};

// ==========================================
// Export individual provider functions
// ==========================================

/**
 * Get the environment configuration
 * Use this in services/components with inject()
 */
export const getEnvironment = () => {
  return inject('ENVIRONMENT') as typeof import('../../environments/environment').environment;
};

/**
 * Check if running in production mode
 */
export const isProduction = () => {
  const env = getEnvironment();
  return env.production;
};

/**
 * Check if a feature is enabled
 */
export const isFeatureEnabled = (feature: string) => {
  const env = getEnvironment();
  return env.features[feature as keyof typeof env.features];
};
