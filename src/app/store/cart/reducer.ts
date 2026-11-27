// ==========================================
// KEMHA B2B Ecommerce - Cart Reducer
// ==========================================

import { createReducer, on } from '@ngrx/store';
import { CartActions } from './actions';
import { CartItem, CartState, cartAdapter, initialCartState } from './state';

export const cartReducer = createReducer(
  initialCartState,

  on(CartActions.addItem, (state, { product, size, quantity = 1 }): CartState => {
    const compositeId = `${product.id}-${size}`;
    const existing = state.entities[compositeId];

    if (existing) {
      return cartAdapter.updateOne(
        {
          id: compositeId,
          changes: { quantity: existing.quantity + quantity },
        },
        state
      );
    }

    const item: CartItem = {
      id: compositeId,
      productId: product.id,
      size,
      sku: product.sku,
      name: product.name,
      price: product.price,
      currency: product.currency,
      imageUrls: product.imageUrls,
      quantity,
    };

    return cartAdapter.addOne(item, state);
  }),

  on(CartActions.removeItem, (state, { id }): CartState =>
    cartAdapter.removeOne(id, state)
  ),

  on(CartActions.updateQuantity, (state, { id, quantity }): CartState => {
    if (quantity <= 0) {
      return cartAdapter.removeOne(id, state);
    }

    return cartAdapter.updateOne(
      { id, changes: { quantity } },
      state
    );
  }),

  on(CartActions.clearCart, (state): CartState => cartAdapter.removeAll(state)),

  on(CartActions.loadCartSuccess, (state, { items }): CartState =>
    cartAdapter.setAll(items, state)
  ),

  on(CartActions.loadCartFailure, (state): CartState => ({
    ...state,
    isCartOpen: false,
  })),

  on(CartActions.openCart, (state): CartState => ({
    ...state,
    isCartOpen: true,
  })),

  on(CartActions.closeCart, (state): CartState => ({
    ...state,
    isCartOpen: false,
  }))
);
