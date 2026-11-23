// ==========================================
// KEMHA B2B Ecommerce - App Configuration
// Provider functions for application configuration
// ==========================================

import { ApplicationConfig, EnvironmentProviders, Provider, inject, isDevMode } from '@angular/core';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { provideClientHydration } from '@angular/platform-browser';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideBrowserGlobalErrorListeners } from '@angular/core';
import { providePrimeNG } from 'primeng/config';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';

// Import environment providers
import { provideEnvironment, ENVIRONMENT } from './environment.provider';

// Import routes
import { routes } from '../app.routes';

// Import NgRx store
import {
  reducers,
  metaReducers,
  AuthEffects,
  ProductsEffects,
  CartEffects,
  UiEffects,
} from '../store';

// ==========================================
// Configuration Providers
// ==========================================

/**
 * Core application configuration providers
 */
export const coreProviders: (Provider | EnvironmentProviders)[] = [
  provideBrowserGlobalErrorListeners(),
  provideHttpClient(withInterceptorsFromDi()),
  provideClientHydration(),
  provideAnimationsAsync(),
];

/**
 * Router configuration providers
 */
export const routerProviders: (Provider | EnvironmentProviders)[] = [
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
export const primeNgProviders: (Provider | EnvironmentProviders)[] = [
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
export const environmentProviders: (Provider | EnvironmentProviders)[] = [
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
    provideStore(reducers, { metaReducers }),
    provideEffects([AuthEffects, ProductsEffects, CartEffects, UiEffects]),
    provideStoreDevtools({
      maxAge: 25,
      logOnly: !isDevMode(),
      autoPause: true,
      trace: false,
      connectInZone: true,
    }),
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
  return inject(ENVIRONMENT);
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
