import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from './http.service';

export interface ShippingAddress {
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface CheckoutRequest {
  customerEmail: string;
  customerName?: string;
  shippingAddress: ShippingAddress;
  items: Array<{
    productId: string;
    size: 'S' | 'M' | 'L' | 'XL';
    quantity: number;
  }>;
}

export interface CheckoutResponse {
  orderId: string;
  orderNumber: string;
  checkoutUrl: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerEmail: string;
  customerName?: string;
  items: Array<{
    productId: string;
    size: 'S' | 'M' | 'L' | 'XL';
    sku?: string;
    name?: string;
    price: number;
    quantity: number;
  }>;
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  currency: string;
  status: 'pending' | 'paid' | 'failed' | 'cancelled';
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpService);

  checkout(request: CheckoutRequest): Observable<CheckoutResponse> {
    return this.http.post<CheckoutResponse>('/orders/checkout', request);
  }

  getOrder(id: string): Observable<Order> {
    return this.http.get<Order>(`/orders/${id}`);
  }

  getOrderBySession(sessionId: string): Observable<Order> {
    return this.http.get<Order>('/orders/session', {
      params: { session_id: sessionId },
    });
  }
}
