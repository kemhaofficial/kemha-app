// ==========================================
// KEMHA B2B Ecommerce - UI Reducer
// ==========================================

import { createReducer, on } from '@ngrx/store';
import { UiActions } from './actions';
import { UiState, initialUiState } from './state';

export const uiReducer = createReducer(
  initialUiState,

  on(UiActions.setTheme, (state, { theme }): UiState => ({
    ...state,
    theme,
  })),

  on(UiActions.toggleTheme, (state): UiState => ({
    ...state,
    theme: state.theme === 'dark' ? 'light' : 'dark',
  })),

  on(UiActions.setLoading, (state, { isLoading }): UiState => ({
    ...state,
    isLoading,
  })),

  on(UiActions.openSidebar, (state): UiState => ({
    ...state,
    sidebarOpen: true,
  })),

  on(UiActions.closeSidebar, (state): UiState => ({
    ...state,
    sidebarOpen: false,
  })),

  on(UiActions.toggleSidebar, (state): UiState => ({
    ...state,
    sidebarOpen: !state.sidebarOpen,
  }))
);
