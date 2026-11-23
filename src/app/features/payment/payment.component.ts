// ==========================================
// KEMHA - Payment Component (Placeholder)
// Stripe integration deferred — see KEMHA_V1_PLAN.md Step 4.4
// ==========================================

import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { AppState, selectCartItemCount, selectCartTotal } from '../../store';
import { HeaderComponent } from '../../layout/header/header.component';
import { FooterComponent } from '../../layout/footer/footer.component';
import { AppButtonComponent, AppLoaderComponent } from '../../shared';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [
    CurrencyPipe,
    RouterLink,
    HeaderComponent,
    FooterComponent,
    AppButtonComponent,
    AppLoaderComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="payment-page">
      <app-header />

      <main class="payment-page__main">
        <div class="payment-card">
          <div class="payment-card__icon">💳</div>
          <h1 class="payment-card__title">Secure Payment</h1>
          <p class="payment-card__text">
            Online payment processing is coming soon. For now, complete your
            order and our team will contact you to arrange payment.
          </p>

          <div class="payment-card__total">
            Order total: <strong>{{ total() | currency: 'USD' }}</strong>
          </div>

          <app-button
            variant="primary"
            size="lg"
            (clicked)="placeOrder()"
            [loading]="isProcessing()"
          >
            Place Order
          </app-button>

          <a routerLink="/cart" class="payment-card__back">← Back to cart</a>
        </div>
      </main>

      <app-footer />
    </div>
  `,
  styles: `
    .payment-page {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }

    .payment-page__main {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 48px 20px;
    }

    .payment-card {
      max-width: 460px;
      width: 100%;
      text-align: center;
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-xl);
      padding: 48px 32px;
    }

    .payment-card__icon {
      font-size: 48px;
      margin-bottom: 16px;
    }

    .payment-card__title {
      font-size: 24px;
      font-weight: 700;
      color: var(--kemha-text-primary);
      margin-bottom: 12px;
    }

    .payment-card__text {
      font-size: 14px;
      line-height: 1.7;
      color: var(--kemha-text-secondary);
      margin-bottom: 24px;
    }

    .payment-card__total {
      font-size: 15px;
      color: var(--kemha-text-secondary);
      margin-bottom: 24px;
    }
    .payment-card__total strong {
      color: var(--kemha-accent-light);
      font-size: 18px;
    }

    .payment-card__back {
      display: inline-block;
      margin-top: 20px;
      font-size: 13px;
      color: var(--kemha-text-muted);
      text-decoration: none;
    }
    .payment-card__back:hover {
      color: var(--kemha-accent-light);
    }
  `,
})
export class PaymentComponent {
  private readonly store = inject(Store<AppState>);
  private readonly router = inject(Router);

  protected readonly total = this.store.selectSignal(selectCartTotal);
  protected readonly itemCount = this.store.selectSignal(selectCartItemCount);
  protected readonly isProcessing = signal(false);

  protected placeOrder(): void {
    // TODO: Step 4.4 — integrate Stripe PaymentIntent flow here
    this.isProcessing.set(true);
    setTimeout(() => {
      this.isProcessing.set(false);
      this.router.navigate(['/']);
    }, 800);
  }
}
