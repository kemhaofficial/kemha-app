// ==========================================
// KEMHA B2B Ecommerce - Cart State
// ==========================================

import { EntityState, createEntityAdapter } from '@ngrx/entity';

export interface CartItem {
  id: number; // product id
  sku: string;
  name: string;
  price: number;
  currency: string;
  imageUrl: string;
  quantity: number;
}

export interface CartState extends EntityState<CartItem> {
  isCartOpen: boolean;
}

export const cartAdapter = createEntityAdapter<CartItem>({
  selectId: (item) => item.id,
});

export const cartFeatureKey = 'cart';

export const initialCartState: CartState = cartAdapter.getInitialState({
  isCartOpen: false,
});
