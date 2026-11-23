// ==========================================
// KEMHA B2B Ecommerce - Auth Service
// Authentication & authorization
// ==========================================

import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpService } from './http.service';
import { StorageService } from './storage.service';
import { User } from '../../store/auth/state';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken?: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  companyName?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpService);
  private storage = inject(StorageService);

  /**
   * Authenticate a user. Returns the user profile and access token.
   */
  login(credentials: LoginCredentials): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/auth/login', credentials);
  }

  /**
   * Register a new B2B account.
   */
  register(payload: RegisterPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/auth/register', payload);
  }

  /**
   * Exchange a refresh token for a new access token.
   */
  refreshToken(): Observable<{ token: string; refreshToken?: string }> {
    const refreshToken = this.storage.get<string>('refresh_token');
    return this.http
      .post<{ token: string; refreshToken?: string }>('/auth/refresh', {
        refreshToken,
      })
      .pipe(
        map((response) => {
          this.setTokens(response.token, response.refreshToken);
          return response;
        })
      );
  }

  /**
   * Validate the current token against the backend and return the user.
   */
  validateToken(token: string): Observable<User> {
    return this.http.get<User>('/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  /**
   * Request a password reset email.
   */
  forgotPassword(email: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>('/auth/forgot-password', {
      email,
    });
  }

  /**
   * Synchronous check: is there a non-expired token in storage?
   * For reactive auth state, use the NgRx auth selectors instead.
   */
  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }

    const payload = this.parseJwtPayload(token);
    if (payload?.exp) {
      return payload.exp * 1000 > Date.now();
    }

    return true;
  }

  /**
   * Roles from the stored token payload (client-side hint only —
   * the backend must still enforce authorization).
   */
  getUserRoles(): string[] {
    const token = this.getToken();
    if (!token) {
      return [];
    }

    return this.parseJwtPayload(token)?.roles ?? [];
  }

  isAdmin(): boolean {
    const roles = this.getUserRoles();
    return roles.includes('admin') || roles.includes('superadmin');
  }

  getToken(): string | null {
    return this.storage.get<string>('auth_token');
  }

  setTokens(token: string, refreshToken?: string): void {
    this.storage.set('auth_token', token);
    if (refreshToken) {
      this.storage.set('refresh_token', refreshToken);
    }
  }

  clearTokens(): void {
    this.storage.remove('auth_token');
    this.storage.remove('refresh_token');
  }

  /**
   * Decode a JWT payload without verifying the signature.
   * Only used for client-side expiry/role hints.
   */
  private parseJwtPayload(token: string): any {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch {
      return null;
    }
  }
}
