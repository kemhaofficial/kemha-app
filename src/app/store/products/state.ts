// ==========================================
// KEMHA B2B Ecommerce - Products State
// ==========================================

import { EntityState, createEntityAdapter } from '@ngrx/entity';

export interface ProductSize {
  size: 'M' | 'L' | 'XL' | 'XXL';
  stock: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  imageUrls: string[];
  sizes: ProductSize[];
  isActive: boolean;
}

export interface ProductsState extends EntityState<Product> {
  isLoading: boolean;
  error: string | null;
  selectedProductId: string | null;
  /** Current page of loaded results (1-based) */
  page: number;
  /** Whether more pages can be fetched */
  hasMore: boolean;
}

export const productsAdapter = createEntityAdapter<Product>({
  selectId: (product: Product) => product.id,
  sortComparer: (a, b) => a.name.localeCompare(b.name),
});

export const productsFeatureKey = 'products';

export const initialProductsState: ProductsState =
  productsAdapter.getInitialState({
    isLoading: false,
    error: null,
    selectedProductId: null,
    page: 1,
    hasMore: true,
  });
