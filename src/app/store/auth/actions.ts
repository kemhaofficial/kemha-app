// ==========================================
// KEMHA B2B Ecommerce - Auth Actions
// ==========================================

import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { User } from './state';

export const AuthActions = createActionGroup({
  source: 'Auth',
  events: {
    login: props<{ email: string; password: string }>(),
    loginSuccess: props<{ user: User; token: string }>(),
    loginFailure: props<{ error: string }>(),

    logout: emptyProps(),
    sessionExpired: emptyProps(),

    restoreSession: emptyProps(),
    restoreSessionSuccess: props<{ user: User; token: string }>(),
    restoreSessionFailure: emptyProps(),
  },
});
