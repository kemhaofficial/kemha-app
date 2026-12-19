// ==========================================
// KEMHA B2B Ecommerce - Cart State
// ==========================================

import { EntityState, createEntityAdapter } from '@ngrx/entity';

export interface CartItem {
  id: string; // composite key: productId-size
  productId: string;
  size: 'M' | 'L' | 'XL' | 'XXL';
  sku: string;
  name: string;
  price: number;
  currency: string;
  imageUrls: string[];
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
