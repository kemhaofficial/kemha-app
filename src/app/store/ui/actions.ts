// ==========================================
// KEMHA B2B Ecommerce - UI Actions
// ==========================================

import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { ThemeMode } from './state';

export const UiActions = createActionGroup({
  source: 'UI',
  events: {
    setTheme: props<{ theme: ThemeMode }>(),
    toggleTheme: emptyProps(),

    setLoading: props<{ isLoading: boolean }>(),

    openSidebar: emptyProps(),
    closeSidebar: emptyProps(),
    toggleSidebar: emptyProps(),
  },
});
