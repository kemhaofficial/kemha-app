// ==========================================
// KEMHA B2B Ecommerce - HTTP Service
// Typed wrapper around HttpClient with base URL handling
// ==========================================

import { Injectable, inject } from '@angular/core';
import {
  HttpClient,
  HttpHeaders,
  HttpParams,
  HttpResponse,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { ENVIRONMENT } from '../../config/environment.provider';

export interface RequestOptions {
  headers?: HttpHeaders | Record<string, string>;
  params?:
    | HttpParams
    | Record<string, string | number | boolean | readonly (string | number | boolean)[]>;
}

@Injectable({
  providedIn: 'root',
})
export class HttpService {
  private http = inject(HttpClient);
  private env = inject(ENVIRONMENT);

  get<T>(path: string, options?: RequestOptions): Observable<T> {
    return this.http.get<T>(this.buildUrl(path), this.buildOptions(options));
  }

  getResponse<T>(path: string, options?: RequestOptions): Observable<HttpResponse<T>> {
    return this.http.get<T>(this.buildUrl(path), {
      ...this.buildOptions(options),
      observe: 'response',
    });
  }

  post<T>(path: string, body: unknown, options?: RequestOptions): Observable<T> {
    return this.http.post<T>(this.buildUrl(path), body, this.buildOptions(options));
  }

  put<T>(path: string, body: unknown, options?: RequestOptions): Observable<T> {
    return this.http.put<T>(this.buildUrl(path), body, this.buildOptions(options));
  }

  patch<T>(path: string, body: unknown, options?: RequestOptions): Observable<T> {
    return this.http.patch<T>(this.buildUrl(path), body, this.buildOptions(options));
  }

  delete<T>(path: string, options?: RequestOptions): Observable<T> {
    return this.http.delete<T>(this.buildUrl(path), this.buildOptions(options));
  }

  /**
   * Build a full API URL from a relative path.
   * Accepts paths with or without a leading slash.
   */
  private buildUrl(path: string): string {
    const base = `${this.env.apiUrl}/${this.env.apiVersion}`;
    const normalized = path.startsWith('/') ? path : `/${path}`;
    return `${base}${normalized}`;
  }

  private buildOptions(options?: RequestOptions) {
    if (!options) {
      return {};
    }

    return {
      headers: options.headers,
      params: options.params,
    };
  }
}
