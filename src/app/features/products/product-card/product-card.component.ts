// ==========================================
// KEMHA - Product Card Component
// Individual product card with add-to-cart
// ==========================================

import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../../store/products/state';
import { AppCardComponent } from '../../../shared';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, AppCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-card class="product-card-host">
      <a [routerLink]="['/products', product().id]" class="product-card">
        <div
          class="product-card__image"
          [style.backgroundImage]="imageStyle()"
          [attr.aria-label]="product().name"
        ></div>

        <div class="product-card__body">
          <span class="product-card__sku">{{ product().sku }}</span>
          <h3 class="product-card__name">{{ product().name }}</h3>

          <div class="product-card__meta">
            <span
              class="product-card__stock"
              [class.product-card__stock--out]="!hasStock()"
            >
              {{ hasStock() ? 'In stock' : 'Out of stock' }}
            </span>
          </div>

          <div class="product-card__footer">
            <span class="product-card__price">
              {{ product().price | currency: product().currency }}
            </span>
            <a
              [routerLink]="['/products', product().id]"
              class="product-card__view-btn"
              [class.product-card__view-btn--disabled]="!hasStock()"
            >
              View
            </a>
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

    .product-card__view-btn {
      display: inline-flex;
      align-items: center;
      padding: 8px 18px;
      font-size: 13px;
      font-weight: 600;
      font-family: inherit;
      color: var(--kemha-text-primary);
      background: var(--kemha-primary);
      border-radius: var(--kemha-radius-md);
      text-decoration: none;
      transition: background var(--kemha-transition-fast);
    }
    .product-card__view-btn:hover {
      background: var(--kemha-primary-light);
    }
    .product-card__view-btn--disabled {
      opacity: 0.5;
      pointer-events: none;
    }
  `,
})
export class ProductCardComponent {
  readonly product = input.required<Product>();

  protected readonly hasStock = computed(() =>
    this.product().sizes.some((size) => size.stock > 0)
  );

  protected imageStyle(): string {
    const imageUrls = this.product().imageUrls;
    if (imageUrls && imageUrls.length > 0 && imageUrls[0]) {
      return `url("${encodeURI(imageUrls[0])}")`;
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
}
