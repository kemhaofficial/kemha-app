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
    (state, { products, hasMore }): ProductsState =>
      productsAdapter.setAll(products, {
        ...state,
        isLoading: false,
        error: null,
        page: 1,
        hasMore,
      })
  ),

  on(ProductsActions.loadProductsFailure, (state, { error }): ProductsState => ({
    ...state,
    isLoading: false,
    error,
    hasMore: false,
  })),

  on(ProductsActions.loadMoreProducts, (state): ProductsState => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(
    ProductsActions.loadMoreProductsSuccess,
    (state, { products, page, hasMore }): ProductsState =>
      productsAdapter.addMany(products, {
        ...state,
        isLoading: false,
        error: null,
        page,
        hasMore,
      })
  ),

  on(ProductsActions.loadMoreProductsFailure, (state, { error }): ProductsState => ({
    ...state,
    isLoading: false,
    error,
    hasMore: false,
  })),

  on(ProductsActions.loadProduct, (state): ProductsState => ({
    ...state,
    selectedProductId: null,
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
