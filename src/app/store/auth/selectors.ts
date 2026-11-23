// ==========================================
// KEMHA B2B Ecommerce - Auth Selectors
// ==========================================

import { createFeatureSelector, createSelector } from '@ngrx/store';
import { authFeatureKey, AuthState } from './state';

export const selectAuthState =
  createFeatureSelector<AuthState>(authFeatureKey);

export const selectUser = createSelector(
  selectAuthState,
  (state) => state.user
);

export const selectToken = createSelector(
  selectAuthState,
  (state) => state.token
);

export const selectIsAuthenticated = createSelector(
  selectAuthState,
  (state) => state.token !== null && state.user !== null
);

export const selectAuthLoading = createSelector(
  selectAuthState,
  (state) => state.isLoading
);

export const selectAuthError = createSelector(
  selectAuthState,
  (state) => state.error
);

export const selectUserRoles = createSelector(
  selectUser,
  (user) => user?.roles ?? []
);

export const selectHasRole = (role: string) =>
  createSelector(selectUserRoles, (roles) => roles.includes(role));
