// ==========================================
// KEMHA B2B Ecommerce - Products Actions
// ==========================================

import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Product } from './state';

export const ProductsActions = createActionGroup({
  source: 'Products',
  events: {
    loadProducts: emptyProps(),
    loadProductsSuccess: props<{ products: Product[]; hasMore: boolean }>(),
    loadProductsFailure: props<{ error: string }>(),

    loadMoreProducts: emptyProps(),
    loadMoreProductsSuccess: props<{
      products: Product[];
      page: number;
      hasMore: boolean;
    }>(),
    loadMoreProductsFailure: props<{ error: string }>(),

    loadProduct: props<{ id: string }>(),
    loadProductSuccess: props<{ product: Product }>(),
    loadProductFailure: props<{ error: string }>(),

    selectProduct: props<{ id: string }>(),
    clearSelectedProduct: emptyProps(),
  },
});
