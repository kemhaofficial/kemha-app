// ==========================================
// KEMHA B2B Ecommerce - Cart Effects
// ==========================================

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { debounceTime, take, tap } from 'rxjs/operators';
import { CartActions } from './actions';
import { selectCartItems } from './selectors';

@Injectable()
export class CartEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);

  /**
   * Debounced sync of cart mutations to the backend.
   * Cart persistence to localStorage is handled by the
   * storageSyncMetaReducer (see store/meta-reducers.ts).
   */
  syncCartToServer$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          CartActions.addItem,
          CartActions.removeItem,
          CartActions.updateQuantity,
          CartActions.clearCart
        ),
        debounceTime(1000),
        tap(() => {
          // TODO: Step 2.6 — call cartService.syncCart(items) here.
          // For now just demonstrate reading the latest cart snapshot.
          this.store
            .select(selectCartItems)
            .pipe(take(1))
            .subscribe((items) => {
              void items;
            });
        })
      ),
    { dispatch: false }
  );
}
