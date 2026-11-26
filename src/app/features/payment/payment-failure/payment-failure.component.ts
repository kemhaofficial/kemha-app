// ==========================================
// KEMHA - Payment Failure Component (Placeholder)
// Shown when a payment attempt fails
// ==========================================

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from '../../../layout/header/header.component';
import { FooterComponent } from '../../../layout/footer/footer.component';

@Component({
  selector: 'app-payment-failure',
  standalone: true,
  imports: [RouterLink, HeaderComponent, FooterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="failure-page">
      <app-header />

      <main class="failure-page__main">
        <div class="failure-card">
          <div class="failure-card__icon">!</div>
          <h1 class="failure-card__title">Payment Failed</h1>
          <p class="failure-card__text">
            We couldn't process your payment. Your cart has been preserved —
            please try again or contact support if the problem persists.
          </p>

          <div class="failure-card__actions">
            <a routerLink="/checkout" class="failure-card__btn failure-card__btn--primary">
              Try Again
            </a>
            <a routerLink="/cart" class="failure-card__btn failure-card__btn--ghost">
              Back to Cart
            </a>
          </div>
        </div>
      </main>

      <app-footer />
    </div>
  `,
  styles: `
    .failure-page {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }

    .failure-page__main {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 48px 20px;
    }

    .failure-card {
      max-width: 460px;
      width: 100%;
      text-align: center;
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-xl);
      padding: 48px 32px;
    }

    .failure-card__icon {
      width: 72px;
      height: 72px;
      margin: 0 auto 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 36px;
      font-weight: 700;
      color: #fff;
      background: var(--kemha-error);
      border-radius: 50%;
      animation: failure-shake 0.5s ease-out;
    }

    @keyframes failure-shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-8px); }
      75% { transform: translateX(8px); }
    }

    .failure-card__title {
      font-size: 26px;
      font-weight: 700;
      color: var(--kemha-text-primary);
      margin-bottom: 12px;
    }

    .failure-card__text {
      font-size: 14px;
      line-height: 1.7;
      color: var(--kemha-text-secondary);
      margin-bottom: 28px;
    }

    .failure-card__actions {
      display: flex;
      gap: 12px;
      justify-content: center;
      flex-wrap: wrap;
    }

    .failure-card__btn {
      display: inline-block;
      padding: 12px 28px;
      font-size: 14px;
      font-weight: 600;
      border-radius: var(--kemha-radius-full);
      text-decoration: none;
      transition: all var(--kemha-transition-fast);
    }

    .failure-card__btn--primary {
      color: #fff;
      background: var(--kemha-error);
    }
    .failure-card__btn--primary:hover {
      background: #dc2626;
    }

    .failure-card__btn--ghost {
      color: var(--kemha-text-secondary);
      border: 1px solid var(--kemha-border);
    }
    .failure-card__btn--ghost:hover {
      color: var(--kemha-text-primary);
      border-color: var(--kemha-border-light);
    }
  `,
})
export class PaymentFailureComponent {}
