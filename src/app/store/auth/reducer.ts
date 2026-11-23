// ==========================================
// KEMHA B2B Ecommerce - Auth Reducer
// ==========================================

import { createReducer, on } from '@ngrx/store';
import { AuthActions } from './actions';
import { AuthState, initialAuthState } from './state';

export const authReducer = createReducer(
  initialAuthState,

  on(AuthActions.login, (state): AuthState => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(AuthActions.loginSuccess, (state, { user, token }): AuthState => ({
    ...state,
    user,
    token,
    isLoading: false,
    error: null,
  })),

  on(AuthActions.loginFailure, (state, { error }): AuthState => ({
    ...state,
    isLoading: false,
    error,
  })),

  on(AuthActions.logout, AuthActions.sessionExpired, (): AuthState => ({
    ...initialAuthState,
  })),

  on(AuthActions.restoreSession, (state): AuthState => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(AuthActions.restoreSessionSuccess, (state, { user, token }): AuthState => ({
    ...state,
    user,
    token,
    isLoading: false,
    error: null,
  })),

  on(AuthActions.restoreSessionFailure, (state): AuthState => ({
    ...state,
    isLoading: false,
    user: null,
    token: null,
  }))
);
