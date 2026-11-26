// ==========================================
// KEMHA - Order Summary Component
// Reusable totals breakdown (cart page & checkout)
// ==========================================

import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { CartItem } from '../../../store/cart/state';

export const FREE_SHIPPING_THRESHOLD = 40000;
export const FLAT_SHIPPING_RATE = 2000;

@Component({
  selector: 'app-order-summary',
  standalone: true,
  imports: [CurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="order-summary">
      <h3 class="order-summary__title">Order Summary</h3>

      <div class="order-summary__rows">
        <div class="order-summary__row">
          <span>Subtotal ({{ itemCount() }} items)</span>
          <span>{{ subtotal() | currency: 'INR' }}</span>
        </div>
        <div class="order-summary__row">
          <span>Shipping</span>
          <span [class.order-summary__free]="shipping() === 0">
            {{ shipping() === 0 ? 'FREE' : (shipping() | currency: 'INR') }}
          </span>
        </div>
        @if (shipping() > 0) {
          <p class="order-summary__hint">
            Add {{ (FREE_SHIPPING_THRESHOLD - subtotal()) | currency: 'INR' }} more for free shipping
          </p>
        }
        <div class="order-summary__row order-summary__row--total">
          <span>Total</span>
          <span>{{ total() | currency: 'INR' }}</span>
        </div>
      </div>

      <ng-content />
    </div>
  `,
  styles: `
    .order-summary {
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-lg);
      padding: 24px;
      position: sticky;
      top: 84px;
    }

    .order-summary__title {
      font-size: 18px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      margin-bottom: 18px;
    }

    .order-summary__rows {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .order-summary__row {
      display: flex;
      justify-content: space-between;
      font-size: 14px;
      color: var(--kemha-text-secondary);
    }

    .order-summary__row--total {
      padding-top: 14px;
      border-top: 1px solid var(--kemha-border);
      font-size: 17px;
      font-weight: 700;
      color: var(--kemha-text-primary);
    }

    .order-summary__free {
      color: var(--kemha-success);
      font-weight: 600;
    }

    .order-summary__hint {
      font-size: 12px;
      color: var(--kemha-text-muted);
      margin-top: -6px;
    }

    @media (max-width: 900px) {
      .order-summary {
        position: static;
      }
    }
  `,
})
export class OrderSummaryComponent {
  protected readonly FREE_SHIPPING_THRESHOLD = FREE_SHIPPING_THRESHOLD;

  readonly items = input.required<CartItem[]>();

  protected readonly subtotal = computed(() =>
    this.items().reduce((sum, item) => sum + item.price * item.quantity, 0)
  );

  protected readonly itemCount = computed(() =>
    this.items().reduce((sum, item) => sum + item.quantity, 0)
  );

  protected readonly shipping = computed(() =>
    this.subtotal() >= FREE_SHIPPING_THRESHOLD || this.subtotal() === 0
      ? 0
      : FLAT_SHIPPING_RATE
  );

  protected readonly total = computed(() => this.subtotal() + this.shipping());
}
