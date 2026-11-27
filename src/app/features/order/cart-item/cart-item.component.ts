// ==========================================
// KEMHA - Cart Item Component
// Single cart line: quantity stepper, line total, remove
// ==========================================

import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Store } from '@ngrx/store';
import { AppState, CartActions } from '../../../store';
import { CartItem } from '../../../store/cart/state';

@Component({
  selector: 'app-cart-item',
  standalone: true,
  imports: [CurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="cart-item">
      <div
        class="cart-item__image"
        [style.backgroundImage]="imageStyle()"
        [attr.aria-label]="item().name"
      ></div>

      <div class="cart-item__details">
        <h3 class="cart-item__name">{{ item().name }}</h3>
        <span class="cart-item__sku">{{ item().sku }}</span>
        <span class="cart-item__size">Size: {{ item().size }}</span>
        <span class="cart-item__unit-price">
          {{ item().price | currency: item().currency }} each
        </span>
      </div>

      <div class="cart-item__quantity">
        <button
          type="button"
          class="cart-item__qty-btn"
          [disabled]="item().quantity <= 1"
          (click)="changeQuantity(item().quantity - 1)"
          aria-label="Decrease quantity"
        >
          −
        </button>
        <span class="cart-item__qty-value">{{ item().quantity }}</span>
        <button
          type="button"
          class="cart-item__qty-btn"
          (click)="changeQuantity(item().quantity + 1)"
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>

      <div class="cart-item__total">
        {{ lineTotal() | currency: item().currency }}
      </div>

      <button
        type="button"
        class="cart-item__remove"
        (click)="remove()"
        aria-label="Remove item"
        title="Remove"
      >
        ×
      </button>
    </div>
  `,
  styles: `
    .cart-item {
      display: grid;
      grid-template-columns: 72px 1fr auto auto auto;
      align-items: center;
      gap: 16px;
      padding: 16px;
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-lg);
    }

    .cart-item__image {
      width: 72px;
      height: 72px;
      border-radius: var(--kemha-radius-md);
      background-size: cover;
      background-position: center;
    }

    .cart-item__details {
      display: flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
    }

    .cart-item__name {
      font-size: 15px;
      font-weight: 600;
      color: var(--kemha-text-primary);
    }

    .cart-item__sku {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--kemha-text-muted);
    }

    .cart-item__size {
      font-size: 12px;
      color: var(--kemha-text-secondary);
      font-weight: 500;
    }

    .cart-item__unit-price {
      font-size: 13px;
      color: var(--kemha-text-secondary);
    }

    .cart-item__quantity {
      display: flex;
      align-items: center;
      gap: 4px;
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-md);
      overflow: hidden;
    }

    .cart-item__qty-btn {
      width: 32px;
      height: 32px;
      font-size: 16px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      background: var(--kemha-bg-tertiary);
      border: none;
      cursor: pointer;
      transition: background var(--kemha-transition-fast);
    }
    .cart-item__qty-btn:hover:not(:disabled) {
      background: var(--kemha-bg-elevated);
    }
    .cart-item__qty-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .cart-item__qty-value {
      min-width: 36px;
      text-align: center;
      font-size: 14px;
      font-weight: 600;
      color: var(--kemha-text-primary);
    }

    .cart-item__total {
      font-size: 16px;
      font-weight: 700;
      color: var(--kemha-text-primary);
      min-width: 80px;
      text-align: right;
    }

    .cart-item__remove {
      width: 34px;
      height: 34px;
      font-size: 20px;
      line-height: 1;
      color: var(--kemha-text-muted);
      background: transparent;
      border: none;
      border-radius: var(--kemha-radius-sm);
      cursor: pointer;
      transition: color var(--kemha-transition-fast),
        background var(--kemha-transition-fast);
    }
    .cart-item__remove:hover {
      color: var(--kemha-error);
      background: rgba(239, 68, 68, 0.1);
    }

    @media (max-width: 640px) {
      .cart-item {
        grid-template-columns: 56px 1fr auto;
        grid-template-areas:
          'image details remove'
          'image qty total';
        row-gap: 12px;
      }
      .cart-item__image { grid-area: image; width: 56px; height: 56px; }
      .cart-item__details { grid-area: details; }
      .cart-item__quantity { grid-area: qty; justify-self: start; }
      .cart-item__total { grid-area: total; align-self: center; }
      .cart-item__remove { grid-area: remove; }
    }
  `,
})
export class CartItemComponent {
  private readonly store = inject(Store<AppState>);

  readonly item = input.required<CartItem>();

  protected readonly lineTotal = computed(
    () => this.item().price * this.item().quantity
  );

  protected imageStyle(): string {
    const imageUrls = this.item().imageUrls;
    if (imageUrls && imageUrls.length > 0 && imageUrls[0]) {
      return `url("${encodeURI(imageUrls[0])}")`;
    }
    return this.imageGradient();
  }

  private imageGradient(): string {
    const hues = [265, 220, 340, 160, 30, 190];
    const hue = hues[this.hashString(this.item().id) % hues.length];
    return `linear-gradient(135deg, hsl(${hue} 45% 28%), hsl(${hue + 30} 50% 18%))`;
  }

  private hashString(value: string): number {
    let hash = 0;
    for (const char of value) {
      hash = (hash * 31 + char.charCodeAt(0)) | 0;
    }
    return Math.abs(hash);
  }

  protected changeQuantity(quantity: number): void {
    this.store.dispatch(
      CartActions.updateQuantity({ id: this.item().id, quantity })
    );
  }

  protected remove(): void {
    this.store.dispatch(CartActions.removeItem({ id: this.item().id }));
  }
}
