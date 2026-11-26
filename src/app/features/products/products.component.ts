// ==========================================
// KEMHA - Products Component
// Product listing: search, filters, sorting, infinite scroll
// ==========================================

import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Store } from '@ngrx/store';
import { Subject, combineLatest, fromEvent } from 'rxjs';
import { auditTime, filter, map, startWith, takeUntil } from 'rxjs/operators';
import {
  AppState,
  ProductsActions,
  selectAllProducts,
  selectProductsCategories,
  selectProductsError,
  selectProductsHasMore,
  selectProductsLoading,
} from '../../store';
import { Product } from '../../store/products/state';
import { HeaderComponent } from '../../layout/header/header.component';
import { FooterComponent } from '../../layout/footer/footer.component';
import { AppLoaderComponent, AppDropdownComponent, DropdownOption } from '../../shared';
import { ProductCardComponent } from './product-card/product-card.component';
import { ProductFilterComponent, ProductFilters } from './product-filter/product-filter.component';
import { ProductSearchComponent } from './product-search/product-search.component';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

const DEFAULT_FILTERS: ProductFilters = {
  categories: [],
  minPrice: null,
  maxPrice: null,
  inStockOnly: false,
};

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [
    HeaderComponent,
    FooterComponent,
    AppLoaderComponent,
    AppDropdownComponent,
    ProductCardComponent,
    ProductFilterComponent,
    ProductSearchComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="products-page">
      <app-header />

      <main class="products-page__main">
        <div class="products-page__header">
          <div>
            <h1 class="products-page__title">Products</h1>
            <p class="products-page__count">{{ filteredProducts().length }} items</p>
          </div>

          <div class="products-page__controls">
            <div class="products-page__search">
              <app-product-search (searchChange)="onSearch($event)" />
            </div>
            <div class="products-page__sort">
              <app-dropdown
                [options]="sortOptions"
                [placeholder]="'Sort by'"
                [value]="sort()"
                (valueChange)="onSortChange($event)"
              />
            </div>
          </div>
        </div>

        <div class="products-page__body">
          <app-product-filter
            [categories]="categories()"
            (filterChange)="onFilterChange($event)"
          />

          <section class="products-page__grid-section">
            @if (isLoading() && products().length === 0) {
              <div class="products-page__loading">
                <app-loader variant="skeleton" [lines]="8" />
              </div>
            } @else if (error() && products().length === 0) {
              <div class="products-page__error">
                <h3>Unable to load products</h3>
                <p>{{ error() }}</p>
                <button type="button" class="products-page__retry" (click)="retry()">
                  Try again
                </button>
              </div>
            } @else if (filteredProducts().length === 0) {
              <div class="products-page__empty">
                <h3>No products found</h3>
                <p>Try adjusting your search or filters.</p>
              </div>
            } @else {
              <div class="products-grid">
                @for (product of filteredProducts(); track product.id) {
                  <app-product-card [product]="product" />
                }
              </div>

              @if (isLoading()) {
                <div class="products-page__loading-more">
                  <app-loader variant="dots" label="Loading more..." />
                </div>
              } @else if (!hasMore()) {
                <p class="products-page__end">You've reached the end of the catalog.</p>
              }
            }
          </section>
        </div>
      </main>

      <app-footer />
    </div>
  `,
  styles: `
    .products-page {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }

    .products-page__main {
      flex: 1;
      max-width: 1280px;
      width: 100%;
      margin: 0 auto;
      padding: 32px 20px 64px;
    }

    .products-page__header {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
      margin-bottom: 28px;
    }

    .products-page__title {
      font-size: 30px;
      font-weight: 700;
      color: var(--kemha-text-primary);
    }

    .products-page__count {
      font-size: 14px;
      color: var(--kemha-text-muted);
      margin-top: 4px;
    }

    .products-page__controls {
      display: flex;
      gap: 12px;
      align-items: center;
      flex-wrap: wrap;
    }

    .products-page__search {
      width: 300px;
    }

    .products-page__sort {
      width: 180px;
    }

    .products-page__body {
      display: grid;
      grid-template-columns: 260px 1fr;
      gap: 28px;
      align-items: start;
    }

    .products-page__grid-section {
      min-width: 0;
    }

    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
      gap: 20px;
    }

    .products-page__loading,
    .products-page__loading-more {
      display: flex;
      justify-content: center;
      padding: 48px 0;
    }

    .products-page__empty {
      text-align: center;
      padding: 80px 20px;
      color: var(--kemha-text-muted);
    }
    .products-page__empty h3 {
      color: var(--kemha-text-primary);
      margin-bottom: 8px;
    }

    .products-page__error {
      text-align: center;
      padding: 80px 20px;
      color: var(--kemha-text-secondary);
    }
    .products-page__error h3 {
      color: var(--kemha-text-primary);
      margin-bottom: 8px;
    }

    .products-page__retry {
      margin-top: 20px;
      padding: 11px 28px;
      font-family: inherit;
      font-size: 14px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      background: var(--kemha-primary);
      border: none;
      border-radius: var(--kemha-radius-full);
      cursor: pointer;
    }
    .products-page__retry:hover {
      background: var(--kemha-primary-light);
    }

    .products-page__end {
      text-align: center;
      padding: 32px 0;
      font-size: 13px;
      color: var(--kemha-text-muted);
    }

    @media (max-width: 900px) {
      .products-page__body {
        grid-template-columns: 1fr;
      }
      .products-page__search {
        width: 100%;
        flex: 1 1 100%;
      }
    }
  `,
})
export class ProductsComponent implements AfterViewInit, OnDestroy {
  private readonly store = inject(Store<AppState>);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroy$ = new Subject<void>();

  // Store state
  protected readonly products = this.store.selectSignal(selectAllProducts);
  protected readonly categories = this.store.selectSignal(selectProductsCategories);
  protected readonly isLoading = this.store.selectSignal(selectProductsLoading);
  protected readonly hasMore = this.store.selectSignal(selectProductsHasMore);
  protected readonly error = this.store.selectSignal(selectProductsError);

  // Local UI state
  protected readonly searchQuery = signal('');
  protected readonly filters = signal<ProductFilters>(DEFAULT_FILTERS);
  protected readonly sort = signal<SortOption>('featured');

  protected readonly sortOptions: DropdownOption[] = [
    { label: 'Featured', value: 'featured' },
    { label: 'Price: Low to High', value: 'price-asc' },
    { label: 'Price: High to Low', value: 'price-desc' },
    { label: 'Name: A–Z', value: 'name-asc' },
  ];

  private readonly search$ = new Subject<string>();
  private readonly filters$ = new Subject<ProductFilters>();

  /**
   * combineLatest merges the search stream and filter stream so any
   * change in either re-evaluates the filtered product list.
   */
  private readonly criteria$ = combineLatest([
    this.search$.pipe(startWith('')),
    this.filters$.pipe(startWith(DEFAULT_FILTERS)),
  ]);

  constructor() {
    this.criteria$
      .pipe(takeUntil(this.destroy$))
      .subscribe(([query, filters]) => {
        this.searchQuery.set(query);
        this.filters.set(filters);
      });

    this.store.dispatch(ProductsActions.loadProducts());
  }

  /** Filtered + sorted product list (client-side over loaded pages) */
  protected readonly filteredProducts = computed<Product[]>(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const f = this.filters();
    const sortBy = this.sort();

    let list = this.products().filter((p) => {
      if (query && !(`${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(query))) {
        return false;
      }
      if (f.categories.length && !f.categories.includes(p.category)) {
        return false;
      }
      if (f.minPrice !== null && p.price < f.minPrice) {
        return false;
      }
      if (f.maxPrice !== null && p.price > f.maxPrice) {
        return false;
      }
      if (f.inStockOnly && p.stockQuantity <= 0) {
        return false;
      }
      return true;
    });

    switch (sortBy) {
      case 'price-asc':
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        list = [...list].sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break; // 'featured' keeps store order
    }

    return list;
  });

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // Infinite scroll: auditTime throttles scroll events; filter() only
    // emits when near the bottom of the page.
    fromEvent(window, 'scroll')
      .pipe(
        auditTime(150),
        map(() => ({
          scrollY: window.scrollY,
          innerHeight: window.innerHeight,
          docHeight: document.documentElement.scrollHeight,
        })),
        filter(
          ({ scrollY, innerHeight, docHeight }) =>
            scrollY + innerHeight >= docHeight - 400
        ),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        if (this.hasMore() && !this.isLoading()) {
          this.store.dispatch(ProductsActions.loadMoreProducts());
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.search$.complete();
    this.filters$.complete();
  }

  protected onSearch(query: string): void {
    this.search$.next(query);
  }

  protected onFilterChange(filters: ProductFilters): void {
    this.filters$.next(filters);
  }

  protected onSortChange(value: unknown): void {
    this.sort.set(value as SortOption);
  }

  protected retry(): void {
    this.store.dispatch(ProductsActions.loadProducts());
  }
}
