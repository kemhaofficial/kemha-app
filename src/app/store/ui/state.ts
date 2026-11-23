// ==========================================
// KEMHA B2B Ecommerce - UI State
// ==========================================

export type ThemeMode = 'dark' | 'light';

export interface UiState {
  theme: ThemeMode;
  isLoading: boolean;
  sidebarOpen: boolean;
}

export const uiFeatureKey = 'ui';

export const initialUiState: UiState = {
  theme: 'dark',
  isLoading: false,
  sidebarOpen: false,
};
