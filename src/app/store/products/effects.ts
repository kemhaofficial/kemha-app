// ==========================================
// KEMHA B2B Ecommerce - Products Effects
// ==========================================

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Observable, of } from 'rxjs';
import { catchError, map, mergeMap, switchMap, take } from 'rxjs/operators';
import { AppState } from '../index';
import { ProductsActions } from './actions';
import { Product } from './state';
import { selectProductsState } from './selectors';

const PAGE_SIZE = 12;
const MAX_PAGES = 3;

const CATEGORIES = [
  'Electronics',
  'Office Supplies',
  'Industrial',
  'Packaging',
  'Safety Gear',
  'Cleaning',
];

const NAME_PARTS = [
  'Pro', 'Max', 'Ultra', 'Elite', 'Plus', 'Core', 'Prime', 'Lite',
];

const ITEM_TYPES = [
  'Adapter', 'Module', 'Kit', 'Unit', 'System', 'Pack', 'Set', 'Tool',
];

/** Deterministic mock catalog until the ProductService API lands (Step 4.x backend). */
function generateProducts(page: number): Product[] {
  const start = (page - 1) * PAGE_SIZE;
  return Array.from({ length: PAGE_SIZE }, (_, i) => {
    const id = start + i + 1;
    const category = CATEGORIES[id % CATEGORIES.length];
    return {
      id,
      sku: `${category.slice(0, 3).toUpperCase()}-${1000 + id}`,
      name: `${NAME_PARTS[id % NAME_PARTS.length]} ${ITEM_TYPES[(id * 3) % ITEM_TYPES.length]} ${id}`,
      description: `Commercial-grade ${category.toLowerCase()} product for B2B procurement. Bulk pricing available.`,
      price: Math.round((20 + ((id * 37) % 480)) * 100) / 100,
      currency: 'USD',
      category,
      imageUrl: '',
      stockQuantity: (id * 13) % 200,
      isActive: id % 9 !== 0,
    };
  });
}

@Injectable()
export class ProductsEffects {
  private actions$ = inject(Actions);
  private store = inject<Store<AppState>>(Store);

  /**
   * Load first page of products. switchMap cancels the in-flight
   * request when a newer loadProducts action arrives.
   */
  loadProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.loadProducts),
      switchMap(() =>
        this.fetchProducts(1).pipe(
          map(({ products, hasMore }) =>
            ProductsActions.loadProductsSuccess({ products, hasMore })
          ),
          catchError((error: unknown) =>
            of(
              ProductsActions.loadProductsFailure({
                error: error instanceof Error ? error.message : 'Failed to load products',
              })
            )
          )
        )
      )
    )
  );

  /**
   * Infinite scroll: append the next page. Reads current page from
   * the store so the component doesn't need to track it.
   */
  loadMoreProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.loadMoreProducts),
      mergeMap(() =>
        this.store.select(selectProductsState).pipe(
          take(1),
          mergeMap((state) =>
            this.fetchProducts(state.page + 1).pipe(
              map(({ products, page, hasMore }) =>
                ProductsActions.loadMoreProductsSuccess({ products, page, hasMore })
              ),
              catchError((error: unknown) =>
                of(
                  ProductsActions.loadMoreProductsFailure({
                    error: error instanceof Error ? error.message : 'Failed to load more products',
                  })
                )
              )
            )
          )
        )
      )
    )
  );

  /**
   * Load a single product by id. mergeMap allows concurrent
   * requests for different products.
   */
  loadProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.loadProduct),
      mergeMap(({ id }) =>
        this.fetchProduct(id).pipe(
          map((product) => ProductsActions.loadProductSuccess({ product })),
          catchError((error: unknown) =>
            of(
              ProductsActions.loadProductFailure({
                error: error instanceof Error ? error.message : 'Failed to load product',
              })
            )
          )
        )
      )
    )
  );

  // ==========================================
  // API seams — replace with ProductService calls when the
  // backend endpoints are available
  // ==========================================

  private fetchProducts(
    page: number
  ): Observable<{ products: Product[]; page: number; hasMore: boolean }> {
    // TODO: Replace with productService.getProducts({ page, pageSize: PAGE_SIZE })
    // Simulates network latency for realistic loading states.
    return new Observable((subscriber) => {
      const timer = setTimeout(() => {
        const products = generateProducts(page);
        const hasMore = page < MAX_PAGES;
        subscriber.next({ products, page, hasMore });
        subscriber.complete();
      }, 400);
      return () => clearTimeout(timer);
    });
  }

  private fetchProduct(id: number): Observable<Product> {
    // TODO: Replace with productService.getProduct(id)
    const all = generateProducts(1).concat(
      generateProducts(2),
      generateProducts(3)
    );
    const product = all.find((p) => p.id === id) ?? all[0];
    return of(product);
  }
}
