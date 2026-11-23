// ==========================================
// KEMHA - Orders Component
// Order history (placeholder until order API lands)
// ==========================================

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from '../../../layout/header/header.component';
import { FooterComponent } from '../../../layout/footer/footer.component';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [RouterLink, HeaderComponent, FooterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="orders-page">
      <app-header />

      <main class="orders-page__main">
        <div class="orders-page__header">
          <h1>Order History</h1>
          <a routerLink="/account" class="orders-page__back">← Account</a>
        </div>

        <div class="orders-empty">
          <div class="orders-empty__icon">📦</div>
          <h2>No orders yet</h2>
          <p>When you place orders, they'll appear here.</p>
          <a routerLink="/products" class="orders-empty__btn">Start Shopping</a>
        </div>
      </main>

      <app-footer />
    </div>
  `,
  styles: `
    .orders-page {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }
    .orders-page__main {
      flex: 1;
      max-width: 900px;
      width: 100%;
      margin: 0 auto;
      padding: 40px 20px;
    }
    .orders-page__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 32px;
    }
    .orders-page__header h1 {
      font-size: 28px;
    }
    .orders-page__back {
      font-size: 14px;
      color: var(--kemha-text-secondary);
      text-decoration: none;
    }
    .orders-page__back:hover {
      color: var(--kemha-accent-light);
    }
    .orders-empty {
      text-align: center;
      padding: 80px 20px;
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-lg);
      color: var(--kemha-text-secondary);
    }
    .orders-empty__icon {
      font-size: 56px;
      margin-bottom: 16px;
    }
    .orders-empty h2 {
      color: var(--kemha-text-primary);
      margin-bottom: 8px;
    }
    .orders-empty__btn {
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
export class OrdersComponent {}
