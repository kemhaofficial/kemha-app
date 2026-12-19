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
  notes?: string;
  items: Array<{
    productId: string;
    size: 'M' | 'L' | 'XL' | 'XXL';
    quantity: number;
  }>;
}

export interface CheckoutResponse {
  orderId: string;
  orderNumber: string;
  checkoutUrl?: string;
  status?: Order['status'];
  order?: Order;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerEmail: string;
  customerName?: string;
  shippingAddress?: ShippingAddress;
  notes?: string;
  items: Array<{
    productId: string;
    size: 'M' | 'L' | 'XL' | 'XXL';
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

export interface OrderEmailResult {
  customerEmailSent: boolean;
  adminEmailSent: boolean;
  skipped?: boolean;
  reason?: string;
}

export interface ConfirmOrderRequest {
  sessionId?: string;
  orderId?: string;
}

export type ConfirmOrderResponse = Order & { email?: OrderEmailResult | null };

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

  /**
   * Confirms an order after checkout: the backend verifies the Stripe
   * session server-side (no webhook needed), marks it paid, and sends
   * the customer + admin confirmation emails (deduplicated).
   */
  confirmOrder(request: ConfirmOrderRequest): Observable<ConfirmOrderResponse> {
    return this.http.post<ConfirmOrderResponse>('/orders/confirm', request);
  }
}
