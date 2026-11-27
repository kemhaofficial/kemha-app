// ==========================================
// KEMHA B2B Ecommerce - Cart Actions
// ==========================================

import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { CartItem } from './state';
import { Product, ProductSize } from '../products/state';

export const CartActions = createActionGroup({
  source: 'Cart',
  events: {
    addItem: props<{ product: Product; size: ProductSize['size']; quantity?: number }>(),
    removeItem: props<{ id: string }>(),
    updateQuantity: props<{ id: string; quantity: number }>(),
    clearCart: emptyProps(),

    loadCart: emptyProps(),
    loadCartSuccess: props<{ items: CartItem[] }>(),
    loadCartFailure: props<{ error: string }>(),

    openCart: emptyProps(),
    closeCart: emptyProps(),
  },
});
