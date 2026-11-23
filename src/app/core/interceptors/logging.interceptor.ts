// ==========================================
// KEMHA B2B Ecommerce - Logging Interceptor
// Logs HTTP requests and responses for debugging
// ==========================================

import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { getEnvironment } from '../../config/app.config';

@Injectable({
  providedIn: 'root',
})
export class LoggingInterceptor implements HttpInterceptor {
  private env = getEnvironment();

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    // Skip logging in production or if logging is disabled
    if (this.env.production || !this.env.logging.enabled) {
      return next.handle(req);
    }

    const startTime = Date.now();
    const requestLog = this.formatRequest(req);

    console.group(`[HTTP] ${req.method} ${req.url}`);
    console.log('Request:', requestLog);

    return next.handle(req).pipe(
      tap({
        next: (event) => {
          if (event instanceof HttpResponse) {
            const duration = Date.now() - startTime;
            const responseLog = this.formatResponse(event, duration);
            console.log('Response:', responseLog);
            console.groupEnd();
          }
        },
        error: (error) => {
          const duration = Date.now() - startTime;
          console.error('Error:', {
            status: error.status,
            statusText: error.statusText,
            duration: `${duration}ms`,
            error: error.error,
          });
          console.groupEnd();
        },
      })
    );
  }

  private formatRequest(req: HttpRequest<any>): any {
    return {
      method: req.method,
      url: req.url,
      headers: this.sanitizeHeaders(req.headers),
      body: this.sanitizeBody(req.body),
      params: req.params.toString(),
    };
  }

  private formatResponse(event: HttpResponse<any>, duration: number): any {
    return {
      status: event.status,
      statusText: event.statusText,
      duration: `${duration}ms`,
      headers: this.sanitizeHeaders(event.headers),
      body: this.sanitizeBody(event.body),
    };
  }

  private sanitizeHeaders(headers: any): any {
    const sanitized: any = {};
    headers.keys().forEach((key: string) => {
      // Don't log sensitive headers
      if (key.toLowerCase() !== 'authorization') {
        sanitized[key] = headers.get(key);
      } else {
        sanitized[key] = '***REDACTED***';
      }
    });
    return sanitized;
  }

  private sanitizeBody(body: any): any {
    if (!body) {
      return body;
    }

    // Sanitize sensitive data in request/response body
    const sensitiveKeys = ['password', 'token', 'secret', 'creditCard', 'ssn'];
    const sanitized = { ...body };

    Object.keys(sanitized).forEach((key) => {
      if (sensitiveKeys.some((sensitive) => key.toLowerCase().includes(sensitive))) {
        sanitized[key] = '***REDACTED***';
      }
    });

    return sanitized;
  }
}
