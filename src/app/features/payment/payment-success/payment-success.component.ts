// ==========================================
// KEMHA - Payment Success Component
// Shows the order returned by Stripe Checkout
// ==========================================

import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { AppState, CartActions } from '../../../store';
import { OrderService } from '../../../core/services/order.service';
import type { Order } from '../../../core/services/order.service';
import { HeaderComponent } from '../../../layout/header/header.component';
import { FooterComponent } from '../../../layout/footer/footer.component';

@Component({
  selector: 'app-payment-success',
  standalone: true,
  imports: [
    CurrencyPipe,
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
          <div class="success-card__icon">✓</div>
          <h1 class="success-card__title">Order Confirmed!</h1>
          <p class="success-card__text">
            Thank you for your order. We've received it and will process it
            shortly. A confirmation email is on its way.
          </p>

          @if (isLoading()) {
            <p class="success-card__order-id">Loading order details...</p>
          } @else if (order(); as order) {
            <p class="success-card__order-id">
              Order Number: <strong>{{ order.orderNumber }}</strong>
            </p>
            <p class="success-card__order-id">
              Total: <strong>{{ order.total | currency: order.currency }}</strong>
            </p>
            <p class="success-card__order-id">
              Status: <strong>{{ order.status }}</strong>
            </p>
            @if (order.items && order.items.length > 0) {
              <div class="success-card__items">
                <h3>Items:</h3>
                @for (item of order.items; track item.productId + item.size) {
                  <p class="success-card__item">
                    {{ item.name || item.sku }} - Size {{ item.size }} x {{ item.quantity }}
                  </p>
                }
              </div>
            }
          } @else {
            <p class="success-card__order-id">
              {{ error() ?? 'Order details are unavailable right now.' }}
            </p>
          }

          <div class="success-card__actions">
            <a routerLink="/products" class="success-card__btn success-card__btn--primary">
              Continue Shopping
            </a>
            <a routerLink="/" class="success-card__btn success-card__btn--ghost">
              Back to Home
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
      max-width: 460px;
      width: 100%;
      text-align: center;
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-xl);
      padding: 48px 32px;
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
      font-size: 26px;
      font-weight: 700;
      color: var(--kemha-text-primary);
      margin-bottom: 12px;
    }

    .success-card__text {
      font-size: 14px;
      line-height: 1.7;
      color: var(--kemha-text-secondary);
      margin-bottom: 16px;
    }

    .success-card__order-id {
      font-size: 14px;
      color: var(--kemha-text-muted);
      margin-bottom: 28px;
    }
    .success-card__order-id strong {
      color: var(--kemha-accent-light);
    }

    .success-card__items {
      margin-top: 20px;
      padding-top: 20px;
      border-top: 1px solid var(--kemha-border);
      text-align: left;
    }

    .success-card__items h3 {
      font-size: 14px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      margin-bottom: 10px;
    }

    .success-card__item {
      font-size: 13px;
      color: var(--kemha-text-secondary);
      margin-bottom: 6px;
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
  `,
})
export class PaymentSuccessComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly orderService = inject(OrderService);
  private readonly store = inject(Store<AppState>);

  protected readonly order = signal<Order | null>(null);
  protected readonly isLoading = signal(true);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    const sessionId = this.route.snapshot.queryParamMap.get('session_id');

    if (!sessionId) {
      this.isLoading.set(false);
      this.error.set('Missing payment session.');
      return;
    }

    this.orderService.getOrderBySession(sessionId).subscribe({
      next: (order) => {
        this.order.set(order);
        this.isLoading.set(false);
        this.store.dispatch(CartActions.clearCart());
      },
      error: () => {
        this.isLoading.set(false);
        this.error.set('Unable to load order details.');
      },
    });
  }
}
