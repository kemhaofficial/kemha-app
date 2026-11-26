// ==========================================
// KEMHA - Product Card Component
// Individual product card with add-to-cart
// ==========================================

import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { AppState, CartActions } from '../../../store';
import { Product } from '../../../store/products/state';
import { AppButtonComponent, AppCardComponent } from '../../../shared';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, AppButtonComponent, AppCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-card class="product-card-host">
      <a [routerLink]="['/products', product().id]" class="product-card">
        <div
          class="product-card__image"
          [style.backgroundImage]="imageStyle()"
          [attr.aria-label]="product().name"
        >
          <span class="product-card__category">{{ product().category }}</span>
        </div>

        <div class="product-card__body">
          <span class="product-card__sku">{{ product().sku }}</span>
          <h3 class="product-card__name">{{ product().name }}</h3>

          <div class="product-card__meta">
            <span
              class="product-card__stock"
              [class.product-card__stock--out]="product().stockQuantity === 0"
            >
              {{ product().stockQuantity > 0 ? product().stockQuantity + ' in stock' : 'Out of stock' }}
            </span>
          </div>

          <div class="product-card__footer">
            <span class="product-card__price">
              {{ product().price | currency: product().currency }}
            </span>
            <app-button
              size="sm"
              variant="primary"
              [disabled]="product().stockQuantity === 0"
              (clicked)="addToCart($event)"
            >
              Add
            </app-button>
          </div>
        </div>
      </a>
    </app-card>
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
    }

    .product-card {
      display: flex;
      flex-direction: column;
      height: 100%;
      text-decoration: none;
      color: inherit;
    }

    .product-card__image {
      position: relative;
      height: 170px;
      background-size: cover;
      background-position: center;
    }

    .product-card__category {
      position: absolute;
      top: 10px;
      left: 10px;
      padding: 4px 10px;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--kemha-text-primary);
      background: rgba(15, 15, 35, 0.7);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-full);
      backdrop-filter: blur(4px);
    }

    .product-card__body {
      padding: 14px 16px 16px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      flex: 1;
    }

    .product-card__sku {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--kemha-text-muted);
    }

    .product-card__name {
      font-size: 15px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      line-height: 1.35;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: box;
      overflow: hidden;
    }

    .product-card__stock {
      font-size: 12px;
      color: var(--kemha-success);
    }
    .product-card__stock--out {
      color: var(--kemha-error);
    }

    .product-card__footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: auto;
      padding-top: 12px;
    }

    .product-card__price {
      font-size: 17px;
      font-weight: 700;
      color: var(--kemha-accent-light);
    }
  `,
})
export class ProductCardComponent {
  private readonly store = inject(Store<AppState>);

  readonly product = input.required<Product>();

  protected imageStyle(): string {
    const imageUrl = this.product().imageUrl.trim();
    if (imageUrl) {
      return `url("${encodeURI(imageUrl)}")`;
    }
    return this.imageGradient();
  }

  private imageGradient(): string {
    const hues = [265, 220, 340, 160, 30, 190];
    const hue = hues[this.hashString(this.product().id) % hues.length];
    return `linear-gradient(135deg, hsl(${hue} 45% 28%), hsl(${hue + 30} 50% 18%))`;
  }

  private hashString(value: string): number {
    let hash = 0;
    for (const char of value) {
      hash = (hash * 31 + char.charCodeAt(0)) | 0;
    }
    return Math.abs(hash);
  }

  protected addToCart(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.store.dispatch(
      CartActions.addItem({ product: this.product(), quantity: 1 })
    );
  }
}
