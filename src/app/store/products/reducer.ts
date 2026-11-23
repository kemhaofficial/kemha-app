// ==========================================
// KEMHA B2B Ecommerce - Products Reducer
// ==========================================

import { createReducer, on } from '@ngrx/store';
import { ProductsActions } from './actions';
import { ProductsState, initialProductsState, productsAdapter } from './state';

export const productsReducer = createReducer(
  initialProductsState,

  on(ProductsActions.loadProducts, (state): ProductsState => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(
    ProductsActions.loadProductsSuccess,
    (state, { products }): ProductsState =>
      productsAdapter.setAll(products, {
        ...state,
        isLoading: false,
        error: null,
      })
  ),

  on(ProductsActions.loadProductsFailure, (state, { error }): ProductsState => ({
    ...state,
    isLoading: false,
    error,
  })),

  on(ProductsActions.loadProduct, (state): ProductsState => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(
    ProductsActions.loadProductSuccess,
    (state, { product }): ProductsState =>
      productsAdapter.upsertOne(product, {
        ...state,
        selectedProductId: product.id,
        isLoading: false,
        error: null,
      })
  ),

  on(ProductsActions.loadProductFailure, (state, { error }): ProductsState => ({
    ...state,
    isLoading: false,
    error,
  })),

  on(ProductsActions.selectProduct, (state, { id }): ProductsState => ({
    ...state,
    selectedProductId: id,
  })),

  on(ProductsActions.clearSelectedProduct, (state): ProductsState => ({
    ...state,
    selectedProductId: null,
  }))
);
