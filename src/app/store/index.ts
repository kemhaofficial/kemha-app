// ==========================================
// KEMHA B2B Ecommerce - Store Root
// Barrel exports, root state interface & reducer map
// ==========================================

import { isDevMode } from '@angular/core';
import { ActionReducerMap, MetaReducer } from '@ngrx/store';

import { AuthState, authFeatureKey } from './auth/state';
import { authReducer } from './auth/reducer';
import { ProductsState, productsFeatureKey } from './products/state';
import { productsReducer } from './products/reducer';
import { CartState, cartFeatureKey } from './cart/state';
import { cartReducer } from './cart/reducer';
import { UiState, uiFeatureKey } from './ui/state';
import { uiReducer } from './ui/reducer';
import { loggerMetaReducer, metaReducers as baseMetaReducers } from './meta-reducers';

// Feature state types & initial states
export * from './auth/state';
export * from './products/state';
export * from './cart/state';
export * from './ui/state';

// Actions
export { AuthActions } from './auth/actions';
export { ProductsActions } from './products/actions';
export { CartActions } from './cart/actions';
export { UiActions } from './ui/actions';

// Reducers
export { authReducer } from './auth/reducer';
export { productsReducer } from './products/reducer';
export { cartReducer } from './cart/reducer';
export { uiReducer } from './ui/reducer';

// Effects
export { AuthEffects } from './auth/effects';
export { ProductsEffects } from './products/effects';
export { CartEffects } from './cart/effects';
export { UiEffects } from './ui/effects';

// Selectors
export * from './auth/selectors';
export * from './products/selectors';
export * from './cart/selectors';
export * from './ui/selectors';

// ==========================================
// Root State & Reducers
// ==========================================

export interface AppState {
  [authFeatureKey]: AuthState;
  [productsFeatureKey]: ProductsState;
  [cartFeatureKey]: CartState;
  [uiFeatureKey]: UiState;
}

export const reducers: ActionReducerMap<AppState> = {
  [authFeatureKey]: authReducer,
  [productsFeatureKey]: productsReducer,
  [cartFeatureKey]: cartReducer,
  [uiFeatureKey]: uiReducer,
};

/**
 * Meta reducers: logger is dev-only, storage sync always on.
 */
export const metaReducers: MetaReducer[] = isDevMode()
  ? [loggerMetaReducer, ...baseMetaReducers]
  : [...baseMetaReducers];
