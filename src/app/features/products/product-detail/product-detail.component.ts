// ==========================================
// KEMHA - Product Detail Component
// Single product view with add-to-cart
// ==========================================

import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import {
  AppState,
  CartActions,
  ProductsActions,
  selectCartEntities,
  selectCartItemCount,
  selectProductsError,
  selectProductsLoading,
  selectSelectedProduct,
} from '../../../store';
import { NotificationService, SeoService } from '../../../core/services';
import { AppButtonComponent, AppLoaderComponent } from '../../../shared';
import { ProductSize } from '../../../store/products/state';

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
          <div class="product-detail__images">
            @if (p.imageUrls && p.imageUrls.length > 0) {
              <div
                class="product-detail__image"
                [style.backgroundImage]="imageStyle()"
              ></div>
              @if (p.imageUrls.length > 1) {
                <div class="product-detail__thumbnails">
                  @for (url of p.imageUrls; track url; let i = $index) {
                    <button
                      type="button"
                      class="product-detail__thumbnail"
                      [class.product-detail__thumbnail--active]="selectedImageIndex() === i"
                      [style.backgroundImage]="thumbnailStyle(url)"
                      (click)="selectImage(i)"
                    ></button>
                  }
                </div>
              }
            } @else {
              <div
                class="product-detail__image"
                [style.backgroundImage]="imageGradient()"
              ></div>
            }
          </div>

          <div class="product-detail__info">
            <h1 class="product-detail__name">{{ p.name }}</h1>
            <span class="product-detail__sku">SKU: {{ p.sku }}</span>

            <p class="product-detail__price">
              {{ p.price | currency: p.currency }}
            </p>

            <p class="product-detail__description">{{ p.description }}</p>

            <!-- Size Selection -->
            <div class="product-detail__sizes">
              <h3 class="product-detail__sizes-title">Select Size</h3>
              <div class="product-detail__size-options">
                @for (size of p.sizes; track size.size) {
                  <button
                    type="button"
                    class="product-detail__size-btn"
                    [class.product-detail__size-btn--selected]="selectedSize() === size.size"
                    [class.product-detail__size-btn--out]="size.stock === 0"
                    [disabled]="size.stock === 0"
                    (click)="selectSize(size.size)"
                  >
                    {{ size.size }}
                    @if (size.stock > 0 && size.stock <= 5) {
                      <span class="product-detail__size-stock">Only {{ size.stock }} left</span>
                    }
                  </button>
                }
              </div>
              @if (!selectedSize()) {
                <p class="product-detail__size-hint">Please select a size</p>
              }
            </div>

            <div class="product-detail__actions">
              <div
                class="product-detail__quantity"
                role="group"
                aria-label="Order quantity"
              >
                <button
                  type="button"
                  class="product-detail__qty-btn"
                  [disabled]="!selectedSize() || quantity() <= 1 || maxAddableQuantity() === 0"
                  (click)="decrementQuantity()"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span class="product-detail__qty-value" aria-live="polite">
                  {{ quantity() }}
                </span>
                <button
                  type="button"
                  class="product-detail__qty-btn"
                  [disabled]="!selectedSize() || quantity() >= maxAddableQuantity()"
                  (click)="incrementQuantity()"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <app-button
                variant="primary"
                size="lg"
                [disabled]="!selectedSize() || maxAddableQuantity() === 0"
                (clicked)="addToCart()"
              >
                Add to Cart
              </app-button>

              @if (cartItemCount() > 0) {
                <a routerLink="/cart" class="product-detail__view-cart">
                  View Cart ({{ cartItemCount() }})
                </a>
              }
            </div>

            @if (selectedSize() && maxAddableQuantity() === 0 && selectedSizeStock() > 0) {
              <p class="product-detail__size-hint">
                All {{ selectedSizeStock() }} available unit(s) for size {{ selectedSize() }} are already in your cart.
              </p>
            } @else if (selectedSize() && inCartQuantity() > 0) {
              <p class="product-detail__size-hint">
                {{ inCartQuantity() }} already in cart ({{ maxAddableQuantity() }} more available)
              </p>
            }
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

    .product-detail__images {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .product-detail__image {
      aspect-ratio: 1;
      border-radius: var(--kemha-radius-xl);
      border: 1px solid var(--kemha-border);
      background-size: cover;
      background-position: center;
    }

    .product-detail__thumbnails {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }

    .product-detail__thumbnail {
      width: 80px;
      height: 80px;
      border-radius: var(--kemha-radius-md);
      border: 2px solid var(--kemha-border);
      background-size: cover;
      background-position: center;
      cursor: pointer;
      transition: border-color var(--kemha-transition-fast);
    }

    .product-detail__thumbnail--active {
      border-color: var(--kemha-primary-light);
    }

    .product-detail__thumbnail:hover {
      border-color: var(--kemha-border-light);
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
      margin-bottom: 24px;
    }

    .product-detail__sizes {
      margin-bottom: 24px;
    }

    .product-detail__sizes-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      margin-bottom: 12px;
    }

    .product-detail__size-options {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }

    .product-detail__size-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-width: 60px;
      height: 60px;
      padding: 8px 16px;
      font-size: 16px;
      font-weight: 600;
      font-family: inherit;
      color: var(--kemha-text-primary);
      background: var(--kemha-bg-secondary);
      border: 2px solid var(--kemha-border);
      border-radius: var(--kemha-radius-md);
      cursor: pointer;
      transition: all var(--kemha-transition-fast);
    }

    .product-detail__size-btn:hover:not(:disabled) {
      border-color: var(--kemha-border-light);
      background: var(--kemha-bg-elevated);
    }

    .product-detail__size-btn--selected {
      border-color: var(--kemha-primary-light);
      background: rgba(168, 85, 247, 0.15);
    }

    .product-detail__size-btn--out {
      opacity: 0.4;
      cursor: not-allowed;
      text-decoration: line-through;
    }

    .product-detail__size-stock {
      font-size: 10px;
      font-weight: 400;
      color: var(--kemha-warning);
      margin-top: 2px;
    }

    .product-detail__size-hint {
      font-size: 12px;
      color: var(--kemha-text-muted);
      margin-top: 8px;
    }

    .product-detail__actions {
      display: flex;
      align-items: center;
      gap: 14px;
      flex-wrap: wrap;
    }

    .product-detail__quantity {
      display: inline-flex;
      align-items: center;
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-md);
      background: var(--kemha-bg-secondary);
      overflow: hidden;
    }

    .product-detail__qty-btn {
      width: 44px;
      height: 48px;
      font-size: 18px;
      font-weight: 600;
      font-family: inherit;
      color: var(--kemha-text-primary);
      background: var(--kemha-bg-tertiary);
      border: none;
      cursor: pointer;
      transition: background var(--kemha-transition-fast);
    }

    .product-detail__qty-btn:hover:not(:disabled) {
      background: var(--kemha-bg-elevated);
    }

    .product-detail__qty-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .product-detail__qty-value {
      min-width: 48px;
      text-align: center;
      font-size: 15px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      padding: 0 8px;
    }

    .product-detail__view-cart {
      display: inline-flex;
      align-items: center;
      height: 48px;
      padding: 0 20px;
      font-size: 14px;
      font-weight: 600;
      color: var(--kemha-text-secondary);
      text-decoration: none;
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-md);
      transition: all var(--kemha-transition-fast);
    }

    .product-detail__view-cart:hover {
      color: var(--kemha-text-primary);
      border-color: var(--kemha-primary-light);
      background: var(--kemha-bg-elevated);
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
  private readonly notifications = inject(NotificationService);
  private readonly seo = inject(SeoService);

  /** Bound from the route param via withComponentInputBinding */
  readonly id = input.required<string>();

  protected readonly product = this.store.selectSignal(selectSelectedProduct);
  protected readonly isLoading = this.store.selectSignal(selectProductsLoading);
  protected readonly error = this.store.selectSignal(selectProductsError);
  private readonly cartEntities = this.store.selectSignal(selectCartEntities);
  protected readonly cartItemCount = this.store.selectSignal(selectCartItemCount);

  protected readonly selectedSize = signal<ProductSize['size'] | null>(null);
  protected readonly selectedImageIndex = signal(0);
  protected readonly quantity = signal(1);

  protected readonly selectedSizeStock = computed(() => {
    const p = this.product();
    const size = this.selectedSize();
    if (!p || !size) return 0;
    return p.sizes.find((s) => s.size === size)?.stock ?? 0;
  });

  protected readonly inCartQuantity = computed(() => {
    const p = this.product();
    const size = this.selectedSize();
    if (!p || !size) return 0;
    return this.cartEntities()[`${p.id}-${size}`]?.quantity ?? 0;
  });

  protected readonly maxAddableQuantity = computed(() =>
    Math.max(0, this.selectedSizeStock() - this.inCartQuantity())
  );

  constructor() {
    // Required inputs aren't bound until after construction — dispatch
    // inside an effect so it fires once the route param is available.
    effect(() => {
      this.store.dispatch(ProductsActions.loadProduct({ id: this.id() }));
    });

    // Reset selections when product changes
    effect(() => {
      const p = this.product();
      if (p) {
        this.selectedSize.set(null);
        this.selectedImageIndex.set(0);
        this.quantity.set(1);
      }
    });

    // Per-product SEO (title, OG image, Product/Offer JSON-LD)
    effect(() => {
      const p = this.product();
      if (p) {
        this.seo.setProduct(p);
      }
    });
  }

  protected selectSize(size: ProductSize['size']): void {
    this.selectedSize.set(size);
    this.quantity.set(1);
  }

  protected decrementQuantity(): void {
    this.quantity.update((q) => Math.max(1, q - 1));
  }

  protected incrementQuantity(): void {
    const max = this.maxAddableQuantity();
    this.quantity.update((q) => (max > 0 ? Math.min(max, q + 1) : 1));
  }

  protected selectImage(index: number): void {
    this.selectedImageIndex.set(index);
  }

  protected hasStockForSelectedSize(): boolean {
    return this.selectedSizeStock() > 0;
  }

  protected imageStyle(): string {
    const p = this.product();
    if (!p || !p.imageUrls || p.imageUrls.length === 0) {
      return this.imageGradient();
    }
    const imageUrl = p.imageUrls[this.selectedImageIndex()];
    if (imageUrl) {
      return `url("${encodeURI(imageUrl)}")`;
    }
    return this.imageGradient();
  }

  protected thumbnailStyle(url: string): string {
    return `url("${encodeURI(url)}")`;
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
    const size = this.selectedSize();
    const max = this.maxAddableQuantity();
    if (!p || !size || max <= 0) {
      return;
    }
    const qty = Math.min(Math.max(1, this.quantity()), max);
    this.store.dispatch(CartActions.addItem({ product: p, size, quantity: qty }));
    this.notifications.success(`Added ${qty} × ${p.name} (Size ${size}) to cart`);
    this.quantity.set(1);
  }
}
