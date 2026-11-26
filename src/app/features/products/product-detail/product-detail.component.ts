// ==========================================
// KEMHA - Product Detail Component
// Single product view with add-to-cart
// ==========================================

import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import {
  AppState,
  CartActions,
  ProductsActions,
  selectProductsError,
  selectProductsLoading,
  selectSelectedProduct,
} from '../../../store';
import { AppButtonComponent, AppLoaderComponent } from '../../../shared';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, AppButtonComponent, AppLoaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="product-detail">
      <a routerLink="/products" class="product-detail__back">← Back to products</a>

      @if (product(); as p) {
        <div class="product-detail__layout">
          <div
            class="product-detail__image"
            [style.backgroundImage]="imageStyle()"
          ></div>

          <div class="product-detail__info">
            <span class="product-detail__category">{{ p.category }}</span>
            <h1 class="product-detail__name">{{ p.name }}</h1>
            <span class="product-detail__sku">SKU: {{ p.sku }}</span>

            <p class="product-detail__price">
              {{ p.price | currency: p.currency }}
            </p>

            <p class="product-detail__description">{{ p.description }}</p>

            <p
              class="product-detail__stock"
              [class.product-detail__stock--out]="p.stockQuantity === 0"
            >
              {{ p.stockQuantity > 0 ? p.stockQuantity + ' units available' : 'Out of stock' }}
            </p>

            <app-button
              variant="primary"
              size="lg"
              [disabled]="p.stockQuantity === 0"
              (clicked)="addToCart()"
            >
              Add to Cart
            </app-button>
          </div>
        </div>
      } @else if (isLoading()) {
        <div class="product-detail__loading">
          <app-loader variant="skeleton" [lines]="6" />
        </div>
      } @else {
        <div class="product-detail__error">
          <h2>Product unavailable</h2>
          <p>{{ error() ?? 'The product you are looking for could not be found.' }}</p>
          <a routerLink="/products" class="product-detail__back">← Back to products</a>
        </div>
      }
    </div>
  `,
  styles: `
    .product-detail {
      max-width: 1100px;
      margin: 0 auto;
      padding: 32px 20px 80px;
    }

    .product-detail__back {
      display: inline-block;
      margin-bottom: 28px;
      font-size: 14px;
      font-weight: 500;
      color: var(--kemha-text-secondary);
      text-decoration: none;
    }
    .product-detail__back:hover {
      color: var(--kemha-accent-light);
    }

    .product-detail__layout {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 48px;
      align-items: start;
    }

    .product-detail__image {
      aspect-ratio: 1;
      border-radius: var(--kemha-radius-xl);
      border: 1px solid var(--kemha-border);
      background-size: cover;
      background-position: center;
    }

    .product-detail__category {
      display: inline-block;
      padding: 5px 12px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--kemha-text-primary);
      background: rgba(168, 85, 247, 0.15);
      border-radius: var(--kemha-radius-full);
      margin-bottom: 14px;
    }

    .product-detail__name {
      font-size: 30px;
      font-weight: 700;
      color: var(--kemha-text-primary);
      margin-bottom: 6px;
    }

    .product-detail__sku {
      font-size: 13px;
      color: var(--kemha-text-muted);
    }

    .product-detail__price {
      font-size: 32px;
      font-weight: 700;
      color: var(--kemha-accent-light);
      margin: 20px 0;
    }

    .product-detail__description {
      font-size: 15px;
      line-height: 1.7;
      color: var(--kemha-text-secondary);
      margin-bottom: 20px;
    }

    .product-detail__stock {
      font-size: 14px;
      font-weight: 500;
      color: var(--kemha-success);
      margin-bottom: 24px;
    }
    .product-detail__stock--out {
      color: var(--kemha-error);
    }

    .product-detail__loading {
      max-width: 600px;
    }

    .product-detail__error {
      max-width: 600px;
      padding: 48px 0;
      color: var(--kemha-text-secondary);
    }
    .product-detail__error h2 {
      color: var(--kemha-text-primary);
      margin-bottom: 8px;
    }

    @media (max-width: 768px) {
      .product-detail__layout {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class ProductDetailComponent {
  private readonly store = inject(Store<AppState>);

  /** Bound from the route param via withComponentInputBinding */
  readonly id = input.required<string>();

  protected readonly product = this.store.selectSignal(selectSelectedProduct);
  protected readonly isLoading = this.store.selectSignal(selectProductsLoading);
  protected readonly error = this.store.selectSignal(selectProductsError);

  constructor() {
    // Required inputs aren't bound until after construction — dispatch
    // inside an effect so it fires once the route param is available.
    effect(() => {
      this.store.dispatch(ProductsActions.loadProduct({ id: this.id() }));
    });
  }

  protected imageStyle(): string {
    const imageUrl = this.product()?.imageUrl.trim();
    if (imageUrl) {
      return `url("${encodeURI(imageUrl)}")`;
    }
    return this.imageGradient();
  }

  private imageGradient(): string {
    const p = this.product();
    if (!p) {
      return 'linear-gradient(135deg, #4c1d95, #7c3aed)';
    }
    const hues = [265, 220, 340, 160, 30, 190];
    const hue = hues[this.hashString(p.id) % hues.length];
    return `linear-gradient(135deg, hsl(${hue} 45% 28%), hsl(${hue + 30} 50% 18%))`;
  }

  private hashString(value: string): number {
    let hash = 0;
    for (const char of value) {
      hash = (hash * 31 + char.charCodeAt(0)) | 0;
    }
    return Math.abs(hash);
  }

  protected addToCart(): void {
    const p = this.product();
    if (p) {
      this.store.dispatch(CartActions.addItem({ product: p, quantity: 1 }));
    }
  }
}
