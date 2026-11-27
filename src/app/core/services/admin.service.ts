// ==========================================
// KEMHA - Admin Service
// Handles admin API calls with x-admin-key header
// ==========================================

import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from './http.service';
import { StorageService } from './storage.service';
import type { Product, ProductSize } from '../../store/products/state';

export interface AdminProductsResponse {
  data: Product[];
}

export interface CreateProductPayload {
  sku: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  imageUrls: string[];
  isActive: boolean;
  sizes: ProductSize[];
}

export interface UpdateProductPayload extends Partial<CreateProductPayload> {}

const ADMIN_KEY_STORAGE = 'kemha_admin_key';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpService);
  private storage = inject(StorageService);

  // ==========================================
  // Admin Key Management
  // ==========================================

  getAdminKey(): string | null {
    return this.storage.getSession<string>(ADMIN_KEY_STORAGE);
  }

  setAdminKey(key: string): void {
    this.storage.setSession(ADMIN_KEY_STORAGE, key);
  }

  clearAdminKey(): void {
    this.storage.removeSession(ADMIN_KEY_STORAGE);
  }

  isAuthenticated(): boolean {
    return !!this.getAdminKey();
  }

  private getHeaders(): Record<string, string> {
    const key = this.getAdminKey();
    if (!key) {
      throw new Error('Admin key not set');
    }
    return { 'x-admin-key': key };
  }

  // ==========================================
  // Product Management
  // ==========================================

  getAllProducts(): Observable<AdminProductsResponse> {
    return this.http.get<AdminProductsResponse>('/admin/products', {
      headers: this.getHeaders(),
    });
  }

  createProduct(payload: CreateProductPayload): Observable<Product> {
    return this.http.post<Product>('/admin/products', payload, {
      headers: this.getHeaders(),
    });
  }

  updateProduct(id: string, payload: UpdateProductPayload): Observable<Product> {
    return this.http.patch<Product>(`/admin/products/${id}`, payload, {
      headers: this.getHeaders(),
    });
  }

  deleteProduct(id: string): Observable<{ success: boolean }> {
    return this.http.delete<{ success: boolean }>(`/admin/products/${id}`, {
      headers: this.getHeaders(),
    });
  }

  // ==========================================
  // Validation
  // ==========================================

  validateAdminKey(): Observable<AdminProductsResponse> {
    return this.getAllProducts();
  }
}
