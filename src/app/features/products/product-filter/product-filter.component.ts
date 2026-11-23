// ==========================================
// KEMHA - Product Filter Component
// Sidebar filters: category, price range, stock
// ==========================================

import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

export interface ProductFilters {
  categories: string[];
  minPrice: number | null;
  maxPrice: number | null;
  inStockOnly: boolean;
}

@Component({
  selector: 'app-product-filter',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside class="product-filter">
      <div class="product-filter__header">
        <h3 class="product-filter__title">Filters</h3>
        <button type="button" class="product-filter__reset" (click)="reset()">
          Reset
        </button>
      </div>

      <!-- Category -->
      <div class="product-filter__group">
        <h4 class="product-filter__heading">Category</h4>
        <div class="product-filter__options">
          @for (category of categories(); track category) {
            <label class="product-filter__option">
              <input
                type="checkbox"
                [checked]="selectedCategories().includes(category)"
                (change)="toggleCategory(category)"
              />
              <span>{{ category }}</span>
            </label>
          }
        </div>
      </div>

      <!-- Price range -->
      <div class="product-filter__group">
        <h4 class="product-filter__heading">Price Range</h4>
        <div class="product-filter__price">
          <input
            type="number"
            class="product-filter__price-input"
            placeholder="Min"
            min="0"
            [ngModel]="minPrice()"
            (ngModelChange)="onMinPrice($event)"
          />
          <span class="product-filter__price-sep">–</span>
          <input
            type="number"
            class="product-filter__price-input"
            placeholder="Max"
            min="0"
            [ngModel]="maxPrice()"
            (ngModelChange)="onMaxPrice($event)"
          />
        </div>
      </div>

      <!-- Stock -->
      <div class="product-filter__group">
        <h4 class="product-filter__heading">Availability</h4>
        <label class="product-filter__option">
          <input
            type="checkbox"
            [checked]="inStockOnly()"
            (change)="toggleInStock()"
          />
          <span>In stock only</span>
        </label>
      </div>
    </aside>
  `,
  styles: `
    .product-filter {
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-lg);
      padding: 20px;
      position: sticky;
      top: 84px;
      align-self: start;
    }

    .product-filter__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
    }

    .product-filter__title {
      font-size: 16px;
      font-weight: 600;
      color: var(--kemha-text-primary);
    }

    .product-filter__reset {
      background: none;
      border: none;
      font-size: 13px;
      font-weight: 600;
      color: var(--kemha-accent-light);
      cursor: pointer;
      font-family: inherit;
    }
    .product-filter__reset:hover {
      text-decoration: underline;
    }

    .product-filter__group {
      padding: 16px 0;
      border-top: 1px solid var(--kemha-border-dark, rgba(255,255,255,0.05));
    }
    .product-filter__group:first-of-type {
      border-top: none;
      padding-top: 0;
    }

    .product-filter__heading {
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--kemha-text-muted);
      margin-bottom: 12px;
    }

    .product-filter__options {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .product-filter__option {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      color: var(--kemha-text-secondary);
      cursor: pointer;
    }
    .product-filter__option input {
      accent-color: var(--kemha-primary-light);
      width: 15px;
      height: 15px;
      cursor: pointer;
    }
    .product-filter__option:hover {
      color: var(--kemha-text-primary);
    }

    .product-filter__price {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .product-filter__price-input {
      width: 100%;
      min-width: 0;
      padding: 8px 10px;
      font-family: inherit;
      font-size: 13px;
      color: var(--kemha-text-primary);
      background: var(--kemha-bg-secondary);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-sm);
    }
    .product-filter__price-input:focus {
      outline: none;
      border-color: var(--kemha-primary-light);
    }

    .product-filter__price-sep {
      color: var(--kemha-text-muted);
    }

    @media (max-width: 900px) {
      .product-filter {
        position: static;
      }
    }
  `,
})
export class ProductFilterComponent {
  readonly categories = input.required<string[]>();

  readonly filterChange = output<ProductFilters>();

  protected readonly selectedCategories = signal<string[]>([]);
  protected readonly minPrice = signal<number | null>(null);
  protected readonly maxPrice = signal<number | null>(null);
  protected readonly inStockOnly = signal(false);

  protected toggleCategory(category: string): void {
    this.selectedCategories.update((list) =>
      list.includes(category)
        ? list.filter((c) => c !== category)
        : [...list, category]
    );
    this.emit();
  }

  protected onMinPrice(value: number | string | null): void {
    this.minPrice.set(value === null || value === '' ? null : Number(value));
    this.emit();
  }

  protected onMaxPrice(value: number | string | null): void {
    this.maxPrice.set(value === null || value === '' ? null : Number(value));
    this.emit();
  }

  protected toggleInStock(): void {
    this.inStockOnly.update((v) => !v);
    this.emit();
  }

  protected reset(): void {
    this.selectedCategories.set([]);
    this.minPrice.set(null);
    this.maxPrice.set(null);
    this.inStockOnly.set(false);
    this.emit();
  }

  private emit(): void {
    this.filterChange.emit({
      categories: this.selectedCategories(),
      minPrice: this.minPrice(),
      maxPrice: this.maxPrice(),
      inStockOnly: this.inStockOnly(),
    });
  }
}
