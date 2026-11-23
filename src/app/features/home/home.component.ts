// ==========================================
// KEMHA - Home Component
// Landing page: header, hero carousel, categories, featured products, footer
// ==========================================

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from '../../layout/header/header.component';
import { FooterComponent } from '../../layout/footer/footer.component';
import { CarouselComponent, CarouselSlide } from './carousel/carousel.component';
import { CurrencyPipe } from '@angular/common';
import {
  AppButtonComponent,
  AppCardComponent,
  FadeInComponent,
} from '../../shared';

interface Category {
  name: string;
  description: string;
  icon: string;
  gradient: string;
}

interface FeaturedProduct {
  name: string;
  sku: string;
  price: number;
  gradient: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    RouterLink,
    CurrencyPipe,
    HeaderComponent,
    FooterComponent,
    CarouselComponent,
    AppButtonComponent,
    AppCardComponent,
    FadeInComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="home">
      <app-header />

      <main class="home__main">
        <!-- Hero Carousel -->
        <app-carousel [slides]="heroSlides" [autoplayMs]="6000" />

        <!-- Shop by Category -->
        <section class="home__section">
          <app-fade-in>
            <div class="section-header">
              <h2 class="section-title">Shop by Category</h2>
              <p class="section-subtitle">Browse our curated B2B collections</p>
            </div>
          </app-fade-in>

          <div class="category-grid">
            @for (category of categories; track category.name; let i = $index) {
              <app-fade-in [delay]="i * 80">
                <a class="category-card" [style.background]="category.gradient">
                  <span class="category-card__icon">{{ category.icon }}</span>
                  <span class="category-card__name">{{ category.name }}</span>
                  <span class="category-card__desc">{{ category.description }}</span>
                </a>
              </app-fade-in>
            }
          </div>
        </section>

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
            @for (product of featuredProducts; track product.sku; let i = $index) {
              <app-fade-in [delay]="i * 80">
                <app-card>
                  <div class="product-card">
                    <div
                      class="product-card__image"
                      [style.background]="product.gradient"
                    ></div>
                    <div class="product-card__body">
                      <span class="product-card__sku">{{ product.sku }}</span>
                      <h3 class="product-card__name">{{ product.name }}</h3>
                      <div class="product-card__footer">
                        <span class="product-card__price">
                          {{ product.price | currency: 'USD' }}
                        </span>
                        <app-button size="sm" variant="primary">Add to Cart</app-button>
                      </div>
                    </div>
                  </div>
                </app-card>
              </app-fade-in>
            }
          </div>
        </section>

        <!-- CTA Banner -->
        <section class="home__cta">
          <app-fade-in direction="up">
            <div class="cta-banner">
              <h2 class="cta-banner__title">Ready to stock up?</h2>
              <p class="cta-banner__text">
                Create a free business account and unlock wholesale pricing.
              </p>
              <a routerLink="/register" class="cta-banner__btn">Get Started</a>
            </div>
          </app-fade-in>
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

    /* Category grid */
    .category-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 20px;
    }

    .category-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      padding: 36px 20px;
      border-radius: var(--kemha-radius-lg);
      border: 1px solid var(--kemha-border);
      text-decoration: none;
      text-align: center;
      transition: transform var(--kemha-transition-base),
        box-shadow var(--kemha-transition-base);
    }
    .category-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
    }

    .category-card__icon {
      font-size: 36px;
    }

    .category-card__name {
      font-size: 17px;
      font-weight: 600;
      color: var(--kemha-text-primary);
    }

    .category-card__desc {
      font-size: 13px;
      color: var(--kemha-text-muted);
    }

    /* Product grid */
    .product-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 24px;
    }

    .product-card {
      display: flex;
      flex-direction: column;
      height: 100%;
    }

    .product-card__image {
      height: 180px;
      background-size: cover;
      background-position: center;
    }

    .product-card__body {
      padding: 16px;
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
      font-size: 16px;
      font-weight: 600;
      color: var(--kemha-text-primary);
    }

    .product-card__footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: auto;
      padding-top: 12px;
    }

    .product-card__price {
      font-size: 18px;
      font-weight: 700;
      color: var(--kemha-accent-light);
    }

    /* CTA banner */
    .home__cta {
      padding: 0 20px 80px;
    }

    .cta-banner {
      max-width: 1200px;
      margin: 0 auto;
      padding: 64px 32px;
      text-align: center;
      border-radius: var(--kemha-radius-xl);
      background: linear-gradient(135deg, var(--kemha-primary-dark), var(--kemha-primary));
      border: 1px solid var(--kemha-border-light);
    }

    .cta-banner__title {
      font-size: clamp(24px, 3vw, 34px);
      font-weight: 700;
      color: #fff;
      margin-bottom: 12px;
    }

    .cta-banner__text {
      font-size: 16px;
      color: rgba(255, 255, 255, 0.85);
      margin-bottom: 28px;
    }

    .cta-banner__btn {
      display: inline-block;
      padding: 14px 36px;
      font-size: 15px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      background: #fff;
      border-radius: var(--kemha-radius-full);
      text-decoration: none;
      transition: transform var(--kemha-transition-fast),
        box-shadow var(--kemha-transition-fast);
    }
    .cta-banner__btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
    }
  `,
})
export class HomeComponent {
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

  protected readonly categories: Category[] = [
    { name: 'Electronics', description: 'Components & devices', icon: '⚡', gradient: 'linear-gradient(160deg, #2d1b4e, #1e1e35)' },
    { name: 'Office Supplies', description: 'Workspace essentials', icon: '📎', gradient: 'linear-gradient(160deg, #1e2a4a, #1e1e35)' },
    { name: 'Industrial', description: 'Heavy-duty equipment', icon: '🏭', gradient: 'linear-gradient(160deg, #3d1f2e, #1e1e35)' },
    { name: 'Packaging', description: 'Shipping & storage', icon: '📦', gradient: 'linear-gradient(160deg, #1f3d2e, #1e1e35)' },
    { name: 'Safety Gear', description: 'PPE & compliance', icon: '🦺', gradient: 'linear-gradient(160deg, #3d331f, #1e1e35)' },
    { name: 'Cleaning', description: 'Commercial cleaning', icon: '🧴', gradient: 'linear-gradient(160deg, #1f3d3d, #1e1e35)' },
  ];

  protected readonly featuredProducts: FeaturedProduct[] = [
    { name: 'Industrial USB-C Hub 7-in-1', sku: 'ELC-2041', price: 89.99, gradient: 'linear-gradient(135deg, #4c1d95, #7c3aed)' },
    { name: 'Ergonomic Office Chair Pro', sku: 'OFC-1187', price: 249.0, gradient: 'linear-gradient(135deg, #1e3a5f, #3b82f6)' },
    { name: 'Heavy-Duty Storage Rack', sku: 'IND-3302', price: 159.5, gradient: 'linear-gradient(135deg, #3d1f2e, #ef4444)' },
    { name: 'Commercial Vacuum System', sku: 'CLN-5508', price: 399.0, gradient: 'linear-gradient(135deg, #1f3d2e, #10b981)' },
  ];
}
