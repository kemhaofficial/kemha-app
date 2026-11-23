// ==========================================
// KEMHA - Cart Component
// Shopping cart: line items, totals, checkout CTA
// ==========================================

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { AppState, selectCartItems, selectCartItemCount } from '../../../store';
import { HeaderComponent } from '../../../layout/header/header.component';
import { FooterComponent } from '../../../layout/footer/footer.component';
import { AppButtonComponent } from '../../../shared';
import { CartItemComponent } from '../cart-item/cart-item.component';
import { OrderSummaryComponent } from '../order-summary/order-summary.component';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [
    RouterLink,
    HeaderComponent,
    FooterComponent,
    AppButtonComponent,
    CartItemComponent,
    OrderSummaryComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="cart-page">
      <app-header />

      <main class="cart-page__main">
        <h1 class="cart-page__title">
          Shopping Cart
          @if (itemCount() > 0) {
            <span class="cart-page__count">({{ itemCount() }} items)</span>
          }
        </h1>

        @if (items().length === 0) {
          <div class="cart-page__empty">
            <div class="cart-page__empty-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Looks like you haven't added anything yet.</p>
            <a routerLink="/products" class="cart-page__empty-btn">
              Browse Products
            </a>
          </div>
        } @else {
          <div class="cart-page__layout">
            <div class="cart-page__items">
              @for (item of items(); track item.id) {
                <app-cart-item [item]="item" />
              }

              <a routerLink="/products" class="cart-page__continue">
                ← Continue shopping
              </a>
            </div>

            <app-order-summary [items]="items()">
              <a routerLink="/checkout" class="cart-page__checkout">
                Proceed to Checkout
              </a>
            </app-order-summary>
          </div>
        }
      </main>

      <app-footer />
    </div>
  `,
  styles: `
    .cart-page {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }

    .cart-page__main {
      flex: 1;
      max-width: 1100px;
      width: 100%;
      margin: 0 auto;
      padding: 36px 20px 64px;
    }

    .cart-page__title {
      font-size: 28px;
      font-weight: 700;
      color: var(--kemha-text-primary);
      margin-bottom: 28px;
    }

    .cart-page__count {
      font-size: 16px;
      font-weight: 500;
      color: var(--kemha-text-muted);
    }

    .cart-page__empty {
      text-align: center;
      padding: 100px 20px;
      color: var(--kemha-text-secondary);
    }

    .cart-page__empty-icon {
      font-size: 64px;
      margin-bottom: 20px;
    }

    .cart-page__empty h2 {
      color: var(--kemha-text-primary);
      margin-bottom: 8px;
    }

    .cart-page__empty-btn {
      display: inline-block;
      margin-top: 24px;
      padding: 13px 32px;
      font-size: 15px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      background: var(--kemha-primary);
      border-radius: var(--kemha-radius-full);
      text-decoration: none;
      transition: background var(--kemha-transition-fast);
    }
    .cart-page__empty-btn:hover {
      background: var(--kemha-primary-light);
    }

    .cart-page__layout {
      display: grid;
      grid-template-columns: 1fr 340px;
      gap: 28px;
      align-items: start;
    }

    .cart-page__items {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .cart-page__continue {
      display: inline-block;
      margin-top: 8px;
      font-size: 14px;
      font-weight: 500;
      color: var(--kemha-text-secondary);
      text-decoration: none;
    }
    .cart-page__continue:hover {
      color: var(--kemha-accent-light);
    }

    .cart-page__checkout {
      display: block;
      margin-top: 16px;
      padding: 14px;
      text-align: center;
      font-size: 15px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      background: var(--kemha-primary);
      border-radius: var(--kemha-radius-md);
      text-decoration: none;
      transition: background var(--kemha-transition-fast);
    }
    .cart-page__checkout:hover {
      background: var(--kemha-primary-light);
    }

    @media (max-width: 900px) {
      .cart-page__layout {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class CartComponent {
  private readonly store = inject(Store<AppState>);

  protected readonly items = this.store.selectSignal(selectCartItems);
  protected readonly itemCount = this.store.selectSignal(selectCartItemCount);
}
