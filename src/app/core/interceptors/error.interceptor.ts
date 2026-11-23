// ==========================================
// KEMHA B2B Ecommerce - Error Interceptor
// Centralized error handling for HTTP requests
// ==========================================

import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpErrorResponse,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ErrorInterceptor implements HttpInterceptor {
  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        let errorMessage = '';

        if (error.error instanceof ErrorEvent) {
          // Client-side error
          errorMessage = `Client Error: ${error.error.message}`;
        } else {
          // Server-side error
          switch (error.status) {
            case 400:
              errorMessage = 'Bad Request: Invalid data provided';
              break;
            case 401:
              errorMessage = 'Unauthorized: Please log in again';
              this.handleUnauthorized();
              break;
            case 403:
              errorMessage = 'Forbidden: You do not have permission';
              break;
            case 404:
              errorMessage = 'Not Found: The requested resource was not found';
              break;
            case 409:
              errorMessage = 'Conflict: The resource already exists';
              break;
            case 422:
              errorMessage = 'Unprocessable Entity: Validation error';
              break;
            case 429:
              errorMessage = 'Too Many Requests: Please try again later';
              break;
            case 500:
              errorMessage = 'Internal Server Error: Please try again later';
              break;
            case 502:
              errorMessage = 'Bad Gateway: Server is unavailable';
              break;
            case 503:
              errorMessage = 'Service Unavailable: Server is temporarily down';
              break;
            case 504:
              errorMessage = 'Gateway Timeout: Server took too long to respond';
              break;
            default:
              errorMessage = `Server Error: ${error.status} - ${error.statusText}`;
          }
        }

        console.error('HTTP Error:', errorMessage, error);

        // TODO: Show user-friendly error notification
        // This could use a toast/snackbar service
        this.showErrorNotification(errorMessage);

        return throwError(() => error);
      })
    );
  }

  private handleUnauthorized() {
    // TODO: Redirect to login page or refresh token
    console.log('Handling unauthorized - redirect to login');
    // localStorage.removeItem('kemha_auth_token');
    // window.location.href = '/login';
  }

  private showErrorNotification(message: string) {
    // TODO: Implement actual error notification
    // This could use a toast/snackbar service
    console.log('Error Notification:', message);
  }
}
