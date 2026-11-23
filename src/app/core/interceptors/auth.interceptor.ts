// ==========================================
// KEMHA B2B Ecommerce - Auth Interceptor
// Adds auth tokens to HTTP requests
// ==========================================

import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthInterceptor implements HttpInterceptor {
  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    // Get auth token from localStorage
    const token = this.getAuthToken();

    // Clone the request and add the authorization header if token exists
    if (token) {
      const authReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      });
      return next.handle(authReq);
    }

    // If no token, proceed with original request
    return next.handle(req);
  }

  private getAuthToken(): string | null {
    // TODO: Replace with actual token retrieval from AuthService
    // For now, check localStorage directly
    const token = localStorage.getItem('kemha_auth_token');
    return token;
  }
}
