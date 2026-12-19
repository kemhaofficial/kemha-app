// ==========================================
// KEMHA - Order Success Component
// Shows complete order confirmation details (Stripe or direct checkout).
// Confirmation emails are sent server-side by kemha-api when the
// Stripe webhook marks the order paid.
// ==========================================

import { CurrencyPipe, DatePipe, TitleCasePipe, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  PLATFORM_ID,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { AppState, CartActions } from '../../../store';
import { OrderService } from '../../../core/services/order.service';
import type {
  ConfirmOrderRequest,
  ConfirmOrderResponse,
  Order,
  OrderEmailResult,
} from '../../../core/services/order.service';
import { StorageService } from '../../../core/services/storage.service';
import { HeaderComponent } from '../../../layout/header/header.component';
import { FooterComponent } from '../../../layout/footer/footer.component';

const LAST_CHECKOUT_STORAGE_KEY = 'last_checkout_order';

@Component({
  selector: 'app-payment-success',
  standalone: true,
  imports: [
    CurrencyPipe,
    DatePipe,
    TitleCasePipe,
    RouterLink,
    HeaderComponent,
    FooterComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="success-page">
      <app-header />

      <main class="success-page__main">
        <div class="success-card">
          <div class="success-card__icon" aria-hidden="true">✓</div>
          <h1 class="success-card__title">Order Confirmed!</h1>
          <p class="success-card__text">
            Thank you for ordering with KEMHA. Your order has been received and is
            being prepared for fulfillment.
          </p>

          @if (isLoading()) {
            <p class="success-card__status-msg">Loading order details...</p>
          } @else if (order(); as o) {
            <div class="order-details">
              <div class="order-details__meta">
                <div class="order-meta-item">
                  <span class="order-meta-item__label">Order Number</span>
                  <strong class="order-meta-item__value order-meta-item__value--accent">
                    {{ o.orderNumber }}
                  </strong>
                </div>
                <div class="order-meta-item">
                  <span class="order-meta-item__label">Status</span>
                  <span class="order-status-badge">{{ o.status | titlecase }}</span>
                </div>
                <div class="order-meta-item">
                  <span class="order-meta-item__label">Order Date</span>
                  <span class="order-meta-item__value">
                    {{ o.createdAt | date: 'medium' }}
                  </span>
                </div>
                <div class="order-meta-item">
                  <span class="order-meta-item__label">Customer</span>
                  <span class="order-meta-item__value">
                    {{ o.customerName ? o.customerName + ' · ' : '' }}{{ o.customerEmail }}
                  </span>
                </div>
              </div>

              @if (o.shippingAddress; as addr) {
                <div class="order-details__section">
                  <h2 class="order-details__heading">Shipping Address</h2>
                  <p class="order-details__address">
                    {{ addr.line1 }}<br />
                    {{ addr.city }}, {{ addr.state }} {{ addr.postalCode }}<br />
                    {{ addr.country }}
                  </p>
                </div>
              }

              @if (o.notes) {
                <div class="order-details__section">
                  <h2 class="order-details__heading">Order Notes</h2>
                  <p class="order-details__notes">{{ o.notes }}</p>
                </div>
              }

              @if (o.items && o.items.length > 0) {
                <div class="order-details__section">
                  <h2 class="order-details__heading">Items Ordered</h2>
                  <div class="order-items">
                    @for (item of o.items; track item.productId + '-' + item.size) {
                      <div class="order-item">
                        <div class="order-item__info">
                          <span class="order-item__name">{{ item.name || item.sku || 'Product' }}</span>
                          <span class="order-item__meta">
                            @if (item.sku) { SKU: {{ item.sku }} · }
                            Size {{ item.size }} · Qty {{ item.quantity }} ×
                            {{ item.price | currency: (o.currency || 'INR') }}
                          </span>
                        </div>
                        <span class="order-item__total">
                          {{ (item.price * item.quantity) | currency: (o.currency || 'INR') }}
                        </span>
                      </div>
                    }
                  </div>
                </div>
              }

              <div class="order-details__totals">
                <div class="order-total-row">
                  <span>Subtotal</span>
                  <span>{{ o.subtotal | currency: (o.currency || 'INR') }}</span>
                </div>
                <div class="order-total-row">
                  <span>Shipping</span>
                  <span [class.order-total-row__free]="o.shipping === 0">
                    {{ o.shipping === 0 ? 'FREE' : (o.shipping | currency: (o.currency || 'INR')) }}
                  </span>
                </div>
                @if (o.tax > 0) {
                  <div class="order-total-row">
                    <span>Tax</span>
                    <span>{{ o.tax | currency: (o.currency || 'INR') }}</span>
                  </div>
                }
                <div class="order-total-row order-total-row--grand">
                  <span>Total Paid</span>
                  <span>{{ o.total | currency: (o.currency || 'INR') }}</span>
                </div>
              </div>

              @if (emailStatus() === 'sent') {
                <p class="order-email-note order-email-note--sent">
                  Confirmation email sent to {{ o.customerEmail }}.
                </p>
              } @else if (emailStatus() === 'failed') {
                <p class="order-email-note order-email-note--warn">
                  Order confirmed, but we couldn't dispatch the confirmation email automatically.
                </p>
              } @else {
                <p class="order-email-note order-email-note--sent">
                  A confirmation email will be sent to {{ o.customerEmail }}.
                </p>
              }
            </div>
          } @else {
            <p class="success-card__status-msg">
              {{ error() ?? 'Order details are unavailable right now.' }}
            </p>
          }

          <div class="success-card__actions">
            <a routerLink="/" class="success-card__btn success-card__btn--primary">
              Return to Home
            </a>
            <a routerLink="/products" class="success-card__btn success-card__btn--ghost">
              Continue Shopping
            </a>
          </div>
        </div>
      </main>

      <app-footer />
    </div>
  `,
  styles: `
    .success-page {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }

    .success-page__main {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 48px 20px;
    }

    .success-card {
      max-width: 720px;
      width: 100%;
      text-align: center;
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-xl);
      padding: 44px 32px;
    }

    .success-card__icon {
      width: 72px;
      height: 72px;
      margin: 0 auto 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 36px;
      color: #fff;
      background: var(--kemha-success);
      border-radius: 50%;
      animation: success-pop 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
    }

    @keyframes success-pop {
      from { transform: scale(0); }
      to { transform: scale(1); }
    }

    .success-card__title {
      font-size: 28px;
      font-weight: 700;
      color: var(--kemha-text-primary);
      margin-bottom: 10px;
    }

    .success-card__text {
      font-size: 14px;
      line-height: 1.7;
      color: var(--kemha-text-secondary);
      margin-bottom: 28px;
    }

    .success-card__status-msg {
      font-size: 14px;
      color: var(--kemha-text-muted);
      margin-bottom: 28px;
    }

    .order-details {
      text-align: left;
      background: var(--kemha-bg-secondary);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-lg);
      padding: 24px;
      margin-bottom: 28px;
    }

    .order-details__meta {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
      padding-bottom: 20px;
      border-bottom: 1px solid var(--kemha-border);
    }

    .order-meta-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .order-meta-item__label {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--kemha-text-muted);
    }

    .order-meta-item__value {
      font-size: 14px;
      color: var(--kemha-text-primary);
      word-break: break-word;
    }

    .order-meta-item__value--accent {
      color: var(--kemha-accent-light);
    }

    .order-status-badge {
      display: inline-block;
      align-self: flex-start;
      padding: 3px 10px;
      font-size: 12px;
      font-weight: 600;
      border-radius: var(--kemha-radius-full);
      color: var(--kemha-success);
      background: rgba(16, 185, 129, 0.14);
    }

    .order-details__section {
      padding: 18px 0;
      border-bottom: 1px solid var(--kemha-border);
    }

    .order-details__heading {
      font-size: 13px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--kemha-text-muted);
      margin-bottom: 10px;
    }

    .order-details__address,
    .order-details__notes {
      font-size: 14px;
      line-height: 1.6;
      color: var(--kemha-text-secondary);
      margin: 0;
    }

    .order-items {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .order-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
    }

    .order-item__info {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    .order-item__name {
      font-size: 14px;
      font-weight: 600;
      color: var(--kemha-text-primary);
    }

    .order-item__meta {
      font-size: 12px;
      color: var(--kemha-text-muted);
    }

    .order-item__total {
      font-size: 14px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      white-space: nowrap;
    }

    .order-details__totals {
      padding-top: 18px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .order-total-row {
      display: flex;
      justify-content: space-between;
      font-size: 14px;
      color: var(--kemha-text-secondary);
    }

    .order-total-row__free {
      color: var(--kemha-success);
      font-weight: 600;
    }

    .order-total-row--grand {
      padding-top: 12px;
      border-top: 1px solid var(--kemha-border);
      font-size: 17px;
      font-weight: 700;
      color: var(--kemha-text-primary);
    }

    .order-email-note {
      margin-top: 16px;
      margin-bottom: 0;
      font-size: 12px;
      padding: 10px 12px;
      border-radius: var(--kemha-radius-md);
    }

    .order-email-note--sent {
      color: var(--kemha-success);
      background: rgba(16, 185, 129, 0.1);
    }

    .order-email-note--warn {
      color: var(--kemha-warning);
      background: rgba(245, 158, 11, 0.1);
    }

    .success-card__actions {
      display: flex;
      gap: 12px;
      justify-content: center;
      flex-wrap: wrap;
    }

    .success-card__btn {
      display: inline-block;
      padding: 12px 28px;
      font-size: 14px;
      font-weight: 600;
      border-radius: var(--kemha-radius-full);
      text-decoration: none;
      transition: all var(--kemha-transition-fast);
    }

    .success-card__btn--primary {
      color: var(--kemha-text-primary);
      background: var(--kemha-primary);
    }
    .success-card__btn--primary:hover {
      background: var(--kemha-primary-light);
    }

    .success-card__btn--ghost {
      color: var(--kemha-text-secondary);
      border: 1px solid var(--kemha-border);
    }
    .success-card__btn--ghost:hover {
      color: var(--kemha-text-primary);
      border-color: var(--kemha-border-light);
    }

    @media (max-width: 600px) {
      .success-card {
        padding: 32px 20px;
      }

      .order-details__meta {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class PaymentSuccessComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly orderService = inject(OrderService);
  private readonly storage = inject(StorageService);
  private readonly store = inject(Store<AppState>);
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly order = signal<Order | null>(null);
  protected readonly isLoading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly emailStatus = signal<'sent' | 'queued' | 'failed' | null>(null);

  ngOnInit(): void {
    const sessionId = this.route.snapshot.queryParamMap.get('session_id');
    const orderId = this.route.snapshot.queryParamMap.get('order_id');
    const snapshot = this.storage.getSession<Order>(LAST_CHECKOUT_STORAGE_KEY);
    const navOrder = isPlatformBrowser(this.platformId)
      ? (window.history.state?.['order'] as Order | undefined)
      : undefined;

    if (sessionId) {
      // Confirm verifies payment with Stripe, marks the order paid,
      // triggers confirmation emails, and returns the order.
      this.orderService.confirmOrder({ sessionId }).subscribe({
        next: (res) => this.handleConfirmed(res, snapshot),
        error: () => {
          this.isLoading.set(false);
          this.error.set('Unable to load order details.');
        },
      });
      return;
    }

    if (navOrder) {
      const merged = this.mergeOrderDetails(navOrder, snapshot);
      this.completeOrderSuccess(merged);
      this.confirmViaApi(merged.id ? { orderId: merged.id } : null);
      return;
    }

    if (orderId) {
      this.orderService.confirmOrder({ orderId }).subscribe({
        next: (res) => this.handleConfirmed(res, snapshot),
        error: () => {
          if (snapshot && (snapshot.id === orderId || snapshot.orderNumber === orderId)) {
            this.completeOrderSuccess(snapshot);
            this.confirmViaApi({ orderId });
            return;
          }
          this.isLoading.set(false);
          this.error.set('Unable to load order details.');
        },
      });
      return;
    }

    if (snapshot) {
      this.completeOrderSuccess(snapshot);
      this.confirmViaApi(snapshot.id ? { orderId: snapshot.id } : null);
      return;
    }

    this.isLoading.set(false);
    this.error.set('Missing order details.');
  }

  private mergeOrderDetails(primary: Order, snapshot: Order | null): Order {
    if (
      !snapshot ||
      (snapshot.id !== primary.id && snapshot.orderNumber !== primary.orderNumber)
    ) {
      return primary;
    }

    return {
      ...snapshot,
      ...primary,
      customerName: primary.customerName ?? snapshot.customerName,
      shippingAddress: primary.shippingAddress ?? snapshot.shippingAddress,
      notes: primary.notes ?? snapshot.notes,
      items: primary.items?.length ? primary.items : snapshot.items,
    };
  }

  private completeOrderSuccess(resolvedOrder: Order): void {
    this.order.set(resolvedOrder);
    this.isLoading.set(false);
    this.store.dispatch(CartActions.clearCart());
    this.storage.removeSession(LAST_CHECKOUT_STORAGE_KEY);
  }

  private handleConfirmed(res: ConfirmOrderResponse, snapshot: Order | null): void {
    const { email, ...apiOrder } = res;
    const merged = this.mergeOrderDetails(apiOrder, snapshot);
    this.completeOrderSuccess(merged);
    this.setEmailStatus(email);
  }

  /** Confirms an already-resolved order server-side (emails + paid status). */
  private confirmViaApi(key: ConfirmOrderRequest | null): void {
    if (!key || !isPlatformBrowser(this.platformId)) {
      return;
    }
    this.orderService.confirmOrder(key).subscribe({
      next: (res) => {
        const { email, ...apiOrder } = res;
        const current = this.order();
        if (current && apiOrder.status && apiOrder.status !== current.status) {
          this.order.set({ ...current, status: apiOrder.status });
        }
        this.setEmailStatus(email);
      },
      error: () => this.emailStatus.set('queued'),
    });
  }

  private setEmailStatus(email: OrderEmailResult | null | undefined): void {
    if (email?.customerEmailSent) {
      this.emailStatus.set('sent');
    } else if (email) {
      this.emailStatus.set('failed');
    } else {
      this.emailStatus.set('queued');
    }
  }
}
