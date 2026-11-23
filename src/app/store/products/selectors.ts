// ==========================================
// KEMHA B2B Ecommerce - Products Selectors
// ==========================================

import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  ProductsState,
  productsAdapter,
  productsFeatureKey,
} from './state';

export const selectProductsState =
  createFeatureSelector<ProductsState>(productsFeatureKey);

const productsEntitySelectors = productsAdapter.getSelectors();

export const selectAllProducts = createSelector(
  selectProductsState,
  productsEntitySelectors.selectAll
);

export const selectProductEntities = createSelector(
  selectProductsState,
  productsEntitySelectors.selectEntities
);

export const selectProductIds = createSelector(
  selectProductsState,
  productsEntitySelectors.selectIds
);

export const selectSelectedProductId = createSelector(
  selectProductsState,
  (state) => state.selectedProductId
);

export const selectSelectedProduct = createSelector(
  selectProductEntities,
  selectSelectedProductId,
  (entities, selectedId) =>
    selectedId !== null ? entities[selectedId] ?? null : null
);

export const selectProductsLoading = createSelector(
  selectProductsState,
  (state) => state.isLoading
);

export const selectProductsError = createSelector(
  selectProductsState,
  (state) => state.error
);

export const selectProductCount = createSelector(
  selectProductsState,
  productsEntitySelectors.selectTotal
);

export const selectProductsPage = createSelector(
  selectProductsState,
  (state) => state.page
);

export const selectProductsHasMore = createSelector(
  selectProductsState,
  (state) => state.hasMore
);

export const selectProductsCategories = createSelector(
  selectAllProducts,
  (products) => [...new Set(products.map((p) => p.category))].sort()
);
