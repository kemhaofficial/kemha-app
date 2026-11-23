// ==========================================
// KEMHA B2B Ecommerce - Products Actions
// ==========================================

import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Product } from './state';

export const ProductsActions = createActionGroup({
  source: 'Products',
  events: {
    loadProducts: emptyProps(),
    loadProductsSuccess: props<{ products: Product[] }>(),
    loadProductsFailure: props<{ error: string }>(),

    loadProduct: props<{ id: number }>(),
    loadProductSuccess: props<{ product: Product }>(),
    loadProductFailure: props<{ error: string }>(),

    selectProduct: props<{ id: number }>(),
    clearSelectedProduct: emptyProps(),
  },
});
