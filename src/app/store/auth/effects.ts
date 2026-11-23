// ==========================================
// KEMHA B2B Ecommerce - Auth Effects
// ==========================================

import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Observable, of, timer } from 'rxjs';
import { catchError, exhaustMap, map, mergeMap, switchMap, tap } from 'rxjs/operators';
import { AuthActions } from './actions';
import { AuthService } from '../../core/services/auth.service';
import { StorageService } from '../../core/services/storage.service';

@Injectable()
export class AuthEffects {
  private actions$ = inject(Actions);
  private authService = inject(AuthService);
  private storage = inject(StorageService);
  private platformId = inject(PLATFORM_ID);

  /**
   * Login flow: exhaustMap prevents duplicate login requests
   * while one is in-flight.
   */
  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.login),
      exhaustMap((credentials) =>
        this.authService.login(credentials).pipe(
          map(({ user, token }) => AuthActions.loginSuccess({ user, token })),
          catchError((error: unknown) =>
            of(
              AuthActions.loginFailure({
                error: error instanceof Error ? error.message : 'Login failed',
              })
            )
          )
        )
      )
    )
  );

  /**
   * Persist the auth token in localStorage on auth state changes.
   * Browser-only: localStorage does not exist during SSR.
   */
  persistSession$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loginSuccess, AuthActions.restoreSessionSuccess),
        tap(({ token }) => {
          if (isPlatformBrowser(this.platformId)) {
            this.storage.set('auth_token', token);
          }
        })
      ),
    { dispatch: false }
  );

  clearSession$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.logout, AuthActions.sessionExpired, AuthActions.loginFailure),
        tap(() => {
          if (isPlatformBrowser(this.platformId)) {
            this.authService.clearTokens();
          }
        })
      ),
    { dispatch: false }
  );

  /**
   * On app init, attempt to restore the session from a stored token.
   */
  restoreSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.restoreSession),
      switchMap(() => {
        const token = isPlatformBrowser(this.platformId)
          ? this.storage.get<string>('auth_token')
          : null;

        if (!token) {
          return of(AuthActions.restoreSessionFailure());
        }

        return this.authService.validateToken(token).pipe(
          map((user) => AuthActions.restoreSessionSuccess({ user, token })),
          catchError(() => of(AuthActions.restoreSessionFailure()))
        );
      })
    )
  );

  /**
   * Auto-logout when the session expires.
   */
  sessionExpiry$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.loginSuccess, AuthActions.restoreSessionSuccess),
      mergeMap(() => timer(3600_000).pipe(map(() => AuthActions.sessionExpired())))
    )
  );
}
