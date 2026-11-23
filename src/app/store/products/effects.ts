// ==========================================
// KEMHA B2B Ecommerce - Products Effects
// ==========================================

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Observable, of } from 'rxjs';
import { catchError, map, mergeMap, switchMap } from 'rxjs/operators';
import { ProductsActions } from './actions';
import { Product } from './state';

@Injectable()
export class ProductsEffects {
  private actions$ = inject(Actions);

  /**
   * Load all products. switchMap cancels the in-flight request
   * when a newer loadProducts action arrives.
   */
  loadProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.loadProducts),
      switchMap(() =>
        this.fetchProducts().pipe(
          map((products) => ProductsActions.loadProductsSuccess({ products })),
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
  // API seams — replace with ProductService calls in Step 2.6
  // ==========================================

  private fetchProducts(): Observable<Product[]> {
    // TODO: Step 2.6 — replace with productService.getProducts()
    return of([]);
  }

  private fetchProduct(id: number): Observable<Product> {
    // TODO: Step 2.6 — replace with productService.getProduct(id)
    return of({
      id,
      sku: `SKU-${id}`,
      name: `Product ${id}`,
      description: '',
      price: 0,
      currency: 'USD',
      category: '',
      imageUrl: '',
      stockQuantity: 0,
      isActive: true,
    });
  }
}
