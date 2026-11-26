import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from './http.service';
import type { Product } from '../../store/products/state';

export interface ProductsResponse {
  data: Product[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface ProductQueryParams {
  page?: number;
  pageSize?: number;
  category?: string;
  search?: string;
  sort?: 'name_asc' | 'name_desc' | 'price_asc' | 'price_desc' | 'newest';
  inStock?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpService);

  getProducts(params: ProductQueryParams): Observable<ProductsResponse> {
    const queryParams: Record<string, string | number | boolean> = {};

    if (params.page) queryParams['page'] = params.page;
    if (params.pageSize) queryParams['pageSize'] = params.pageSize;
    if (params.category) queryParams['category'] = params.category;
    if (params.search) queryParams['search'] = params.search;
    if (params.sort) queryParams['sort'] = params.sort;
    if (params.inStock !== undefined) queryParams['inStock'] = params.inStock;

    return this.http.get<ProductsResponse>('/products', { params: queryParams });
  }

  getProduct(id: string): Observable<Product> {
    return this.http.get<Product>(`/products/${id}`);
  }
}
