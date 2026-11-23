// ==========================================
// KEMHA B2B Ecommerce - UI Effects
// ==========================================

import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { take, tap } from 'rxjs/operators';
import { UiActions } from './actions';
import { selectTheme } from './selectors';

@Injectable()
export class UiEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private platformId = inject(PLATFORM_ID);

  /**
   * Apply the active theme to the document root whenever it changes.
   * Theme persistence is handled by the storageSyncMetaReducer.
   */
  applyTheme$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(UiActions.setTheme, UiActions.toggleTheme),
        tap(() => {
          if (!isPlatformBrowser(this.platformId)) {
            return;
          }

          this.store
            .select(selectTheme)
            .pipe(take(1))
            .subscribe((theme) => {
              document.documentElement.classList.toggle(
                'dark-mode',
                theme === 'dark'
              );
            });
        })
      ),
    { dispatch: false }
  );
}
