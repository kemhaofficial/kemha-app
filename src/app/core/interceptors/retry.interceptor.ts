// ==========================================
// KEMHA B2B Ecommerce - Retry Interceptor
// Retries failed requests with exponential backoff
// ==========================================

import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError, timer, of } from 'rxjs';
import {
  mergeMap,
  retryWhen,
  delay,
  take,
  concatMap,
  catchError,
} from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class RetryInterceptor implements HttpInterceptor {
  // Max retry attempts
  private maxRetryAttempts = 3;

  // Base delay in milliseconds
  private baseDelay = 1000;

  // Exponential backoff multiplier
  private backoffMultiplier = 2;

  // HTTP status codes to retry
  private retryableStatusCodes = [0, 408, 429, 500, 502, 503, 504];

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      retryWhen((errors) =>
        errors.pipe(
          mergeMap((error, retryIndex) => {
            // Don't retry if max attempts reached
            if (retryIndex >= this.maxRetryAttempts) {
              return throwError(() => error);
            }

            // Don't retry if status code is not retryable
            if (error.status && !this.shouldRetry(error.status)) {
              return throwError(() => error);
            }

            // Don't retry if it's a client error (4xx except 408, 429)
            if (error.status >= 400 && error.status < 500 && error.status !== 408 && error.status !== 429) {
              return throwError(() => error);
            }

            // Calculate delay with exponential backoff
            const delayMs = this.calculateDelay(retryIndex);
            console.log(
              `[Retry] Attempt ${retryIndex + 1}/${this.maxRetryAttempts} for ${req.url} after ${delayMs}ms`
            );

            return timer(delayMs);
          })
        )
      ),
      catchError((error) => {
        console.error(`[Retry] Max retries reached for ${req.url}`, error);
        return throwError(() => error);
      })
    );
  }

  private shouldRetry(statusCode: number): boolean {
    return this.retryableStatusCodes.includes(statusCode);
  }

  private calculateDelay(retryIndex: number): number {
    // Exponential backoff: baseDelay * (backoffMultiplier ^ retryIndex)
    // Add some jitter to avoid thundering herd problem
    const exponentialDelay = this.baseDelay * Math.pow(this.backoffMultiplier, retryIndex);
    const jitter = Math.random() * 1000; // Random jitter up to 1 second
    return exponentialDelay + jitter;
  }
}
