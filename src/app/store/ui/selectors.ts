// ==========================================
// KEMHA B2B Ecommerce - UI Selectors
// ==========================================

import { createFeatureSelector, createSelector } from '@ngrx/store';
import { UiState, uiFeatureKey } from './state';

export const selectUiState = createFeatureSelector<UiState>(uiFeatureKey);

export const selectTheme = createSelector(
  selectUiState,
  (state) => state.theme
);

export const selectIsDarkMode = createSelector(
  selectTheme,
  (theme) => theme === 'dark'
);

export const selectIsLoading = createSelector(
  selectUiState,
  (state) => state.isLoading
);

export const selectSidebarOpen = createSelector(
  selectUiState,
  (state) => state.sidebarOpen
);
