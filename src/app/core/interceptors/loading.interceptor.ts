// ==========================================
// KEMHA B2B Ecommerce - Loading Interceptor
// Shows/hides loading indicators for HTTP requests
// ==========================================

import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, finalize } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LoadingInterceptor implements HttpInterceptor {
  private activeRequests = 0;

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    // Skip loading indicator for certain requests
    if (this.shouldSkipLoading(req)) {
      return next.handle(req);
    }

    this.activeRequests++;
    this.showLoading();

    return next.handle(req).pipe(
      finalize(() => {
        this.activeRequests--;
        if (this.activeRequests === 0) {
          this.hideLoading();
        }
      })
    );
  }

  private shouldSkipLoading(req: HttpRequest<any>): boolean {
    // Skip loading for requests to certain endpoints
    const skipUrls = ['/api/health', '/api/config'];
    return skipUrls.some((url) => req.url.includes(url));
  }

  private showLoading() {
    // TODO: Implement actual loading indicator
    // This could set a global loading state, show a spinner, etc.
    // For now, just log to console
    console.log('Loading: Showing');
    document.body.classList.add('loading');
  }

  private hideLoading() {
    // TODO: Implement actual loading indicator hide
    console.log('Loading: Hiding');
    document.body.classList.remove('loading');
  }
}
