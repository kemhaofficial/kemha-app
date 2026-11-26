// ==========================================
// KEMHA B2B Ecommerce - Products Effects
// ==========================================

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, map, mergeMap, switchMap, take } from 'rxjs/operators';
import { AppState } from '../index';
import { ProductsActions } from './actions';
import { selectProductsState } from './selectors';
import { ProductService } from '../../core/services/product.service';

const PAGE_SIZE = 12;

@Injectable()
export class ProductsEffects {
  private actions$ = inject(Actions);
  private store = inject<Store<AppState>>(Store);
  private productService = inject(ProductService);

  /**
   * Load first page of products. switchMap cancels the in-flight
   * request when a newer loadProducts action arrives.
   */
  loadProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.loadProducts),
      switchMap(() =>
        this.productService.getProducts({ page: 1, pageSize: PAGE_SIZE }).pipe(
          map((response) =>
            ProductsActions.loadProductsSuccess({
              products: response.data,
              hasMore: response.pagination.page < response.pagination.totalPages,
            })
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
            this.productService
              .getProducts({ page: state.page + 1, pageSize: PAGE_SIZE })
              .pipe(
                map((response) =>
                  ProductsActions.loadMoreProductsSuccess({
                    products: response.data,
                    page: response.pagination.page,
                    hasMore:
                      response.pagination.page < response.pagination.totalPages,
                  })
                ),
                catchError((error: unknown) =>
                  of(
                    ProductsActions.loadMoreProductsFailure({
                      error:
                        error instanceof Error
                          ? error.message
                          : 'Failed to load more products',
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
        this.productService.getProduct(id).pipe(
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
}
