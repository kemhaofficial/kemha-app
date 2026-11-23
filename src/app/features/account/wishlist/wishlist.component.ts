// ==========================================
// KEMHA - Wishlist Component
// Saved-for-later products (placeholder until wishlist API lands)
// ==========================================

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from '../../../layout/header/header.component';
import { FooterComponent } from '../../../layout/footer/footer.component';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [RouterLink, HeaderComponent, FooterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wishlist-page">
      <app-header />

      <main class="wishlist-page__main">
        <div class="wishlist-page__header">
          <h1>Wishlist</h1>
          <a routerLink="/account" class="wishlist-page__back">← Account</a>
        </div>

        <div class="wishlist-empty">
          <div class="wishlist-empty__icon">♡</div>
          <h2>Your wishlist is empty</h2>
          <p>Save products you love for later — wishlist support is coming soon.</p>
          <a routerLink="/products" class="wishlist-empty__btn">Browse Products</a>
        </div>
      </main>

      <app-footer />
    </div>
  `,
  styles: `
    .wishlist-page {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }
    .wishlist-page__main {
      flex: 1;
      max-width: 900px;
      width: 100%;
      margin: 0 auto;
      padding: 40px 20px;
    }
    .wishlist-page__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 32px;
    }
    .wishlist-page__header h1 {
      font-size: 28px;
    }
    .wishlist-page__back {
      font-size: 14px;
      color: var(--kemha-text-secondary);
      text-decoration: none;
    }
    .wishlist-page__back:hover {
      color: var(--kemha-accent-light);
    }
    .wishlist-empty {
      text-align: center;
      padding: 80px 20px;
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-lg);
      color: var(--kemha-text-secondary);
    }
    .wishlist-empty__icon {
      font-size: 56px;
      margin-bottom: 16px;
    }
    .wishlist-empty h2 {
      color: var(--kemha-text-primary);
      margin-bottom: 8px;
    }
    .wishlist-empty__btn {
      display: inline-block;
      margin-top: 24px;
      padding: 12px 32px;
      font-size: 14px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      background: var(--kemha-primary);
      border-radius: var(--kemha-radius-full);
      text-decoration: none;
    }
  `,
})
export class WishlistComponent {}
