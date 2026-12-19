// ==========================================
// KEMHA - Home Component
// Landing page: header, hero carousel, categories, featured products, footer
// ==========================================

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { HeaderComponent } from '../../layout/header/header.component';
import { FooterComponent } from '../../layout/footer/footer.component';
import { CarouselComponent, CarouselSlide } from './carousel/carousel.component';
import { AppState, ProductsActions, selectAllProducts } from '../../store';
import { FadeInComponent } from '../../shared';
import { ProductCardComponent } from '../products/product-card/product-card.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    RouterLink,
    HeaderComponent,
    FooterComponent,
    CarouselComponent,
    FadeInComponent,
    ProductCardComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="home">
      <app-header />

      <main class="home__main">
        <h1 class="home__brand-title">KEMHA — Private Archival House</h1>

        <!-- Hero Carousel -->
        <app-carousel [slides]="heroSlides" [autoplayMs]="6000" />

        <!-- Featured Products -->
        <section class="home__section home__section--alt">
          <app-fade-in>
            <div class="section-header">
              <h2 class="section-title">Featured Products</h2>
              <p class="section-subtitle">Hand-picked items for your business</p>
              <a routerLink="/products" class="section-link">View all products →</a>
            </div>
          </app-fade-in>

          <div class="product-grid">
            @for (product of featuredProducts(); track product.id; let i = $index) {
              <app-fade-in [delay]="i * 80">
                <app-product-card [product]="product" />
              </app-fade-in>
            }
          </div>
        </section>
      </main>

      <app-footer />
    </div>
  `,
  styles: `
    .home {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }

    /* Single semantic h1 — visually hidden, the carousel carries the visual headline */
    .home__brand-title {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
      border: 0;
    }

    .home__main {
      flex: 1;
    }

    .home__section {
      max-width: 1200px;
      margin: 0 auto;
      padding: 72px 20px;
    }

    .home__section--alt {
      background: var(--kemha-bg-secondary);
      max-width: none;
    }
    .home__section--alt > * {
      max-width: 1200px;
      margin-left: auto;
      margin-right: auto;
    }

    .section-header {
      margin-bottom: 40px;
    }

    .section-title {
      font-size: clamp(24px, 3vw, 32px);
      font-weight: 700;
      color: var(--kemha-text-primary);
      margin-bottom: 8px;
    }

    .section-subtitle {
      color: var(--kemha-text-secondary);
      font-size: 15px;
    }

    .section-link {
      display: inline-block;
      margin-top: 10px;
      font-size: 14px;
      font-weight: 600;
      color: var(--kemha-accent-light);
      text-decoration: none;
    }
    .section-link:hover {
      text-decoration: underline;
    }

    /* Product grid */
    .product-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 24px;
    }
  `,
})
export class HomeComponent {
  private readonly store = inject(Store<AppState>);

  protected readonly products = this.store.selectSignal(selectAllProducts);
  protected readonly featuredProducts = computed(() => this.products().slice(0, 4));

  constructor() {
    this.store.dispatch(ProductsActions.loadProducts());
  }

  protected readonly heroSlides: CarouselSlide[] = [
    {
      title: 'Premium B2B Supply, Delivered',
      subtitle: 'Wholesale pricing for businesses of every size — order in bulk, save more.',
      ctaText: 'Shop Now',
      ctaLink: '/products',
      background:
        'linear-gradient(120deg, #3b0d6b 0%, #6b21a8 45%, #1a1a2e 100%)',
    },
    {
      title: 'New Arrivals Every Week',
      subtitle: 'Stay ahead with our constantly updated catalog of quality products.',
      ctaText: 'Explore',
      ctaLink: '/products',
      background:
        'linear-gradient(120deg, #1a1a2e 0%, #4c1d95 50%, #7c3aed 100%)',
    },
    {
      title: 'Fast, Reliable Fulfillment',
      subtitle: 'Track every order from warehouse to doorstep with real-time updates.',
      ctaText: 'Learn More',
      ctaLink: '/about',
      background:
        'linear-gradient(120deg, #0f0f23 0%, #312e81 55%, #6d28d9 100%)',
    },
  ];

}
