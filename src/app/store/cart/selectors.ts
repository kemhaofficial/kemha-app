// ==========================================
// KEMHA B2B Ecommerce - Cart Selectors
// ==========================================

import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CartState, cartAdapter, cartFeatureKey } from './state';

export const selectCartState =
  createFeatureSelector<CartState>(cartFeatureKey);

const cartEntitySelectors = cartAdapter.getSelectors();

export const selectCartItems = createSelector(
  selectCartState,
  cartEntitySelectors.selectAll
);

export const selectCartEntities = createSelector(
  selectCartState,
  cartEntitySelectors.selectEntities
);

export const selectCartItemCount = createSelector(
  selectCartState,
  cartEntitySelectors.selectTotal
);

export const selectIsCartOpen = createSelector(
  selectCartState,
  (state) => state.isCartOpen
);

export const selectCartTotal = createSelector(
  selectCartItems,
  (items) =>
    items.reduce((total, item) => total + item.price * item.quantity, 0)
);

export const selectCartItemQuantity = (productId: string, size: string) =>
  createSelector(
    selectCartEntities,
    (entities) => entities[`${productId}-${size}`]?.quantity ?? 0
  );
