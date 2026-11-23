// ==========================================
// KEMHA B2B Ecommerce - Cache Interceptor
// Caches GET requests to reduce server load
// ==========================================

import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { getEnvironment } from '../../config/app.config';

interface CacheEntry {
  response: HttpEvent<any>;
  timestamp: number;
}

@Injectable({
  providedIn: 'root',
})
export class CacheInterceptor implements HttpInterceptor {
  private env = getEnvironment();
  private cache = new Map<string, CacheEntry>();
  private maxCacheSize = this.env.cache.maxSize;
  private defaultTTL = this.env.cache.defaultTTL;

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    // Only cache GET requests
    if (req.method !== 'GET' || !this.env.cache.enabled) {
      return next.handle(req);
    }

    // Skip caching for certain endpoints
    if (this.shouldSkipCache(req)) {
      return next.handle(req);
    }

    const cacheKey = this.getCacheKey(req);
    const cachedResponse = this.getFromCache(cacheKey);

    if (cachedResponse) {
      console.log(`[Cache] HIT: ${req.url}`);
      return of(cachedResponse);
    }

    console.log(`[Cache] MISS: ${req.url}`);

    return next.handle(req).pipe(
      tap((event: HttpEvent<any>) => {
        if (event instanceof HttpResponse) {
          this.addToCache(cacheKey, event);
        }
      })
    );
  }

  private shouldSkipCache(req: HttpRequest<any>): boolean {
    // Skip caching for certain endpoints
    const skipUrls = ['/api/auth', '/api/cart', '/api/orders'];
    return skipUrls.some((url) => req.url.includes(url));
  }

  private getCacheKey(req: HttpRequest<any>): string {
    // Create a unique cache key based on URL and params
    return `${req.url}?${req.params.toString()}`;
  }

  private getFromCache(key: string): HttpEvent<any> | null {
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    // Check if cache entry has expired
    const now = Date.now();
    if (now - entry.timestamp > this.defaultTTL) {
      this.cache.delete(key);
      return null;
    }

    return entry.response;
  }

  private addToCache(key: string, response: HttpEvent<any>): void {
    // Check cache size limit
    if (this.cache.size >= this.maxCacheSize) {
      // Remove oldest entry (FIFO)
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) {
        this.cache.delete(firstKey);
      }
    }

    this.cache.set(key, {
      response,
      timestamp: Date.now(),
    });
  }

  clearCache(): void {
    this.cache.clear();
  }

  clearCacheForUrl(url: string): void {
    for (const key of this.cache.keys()) {
      if (key.startsWith(url)) {
        this.cache.delete(key);
      }
    }
  }
}
