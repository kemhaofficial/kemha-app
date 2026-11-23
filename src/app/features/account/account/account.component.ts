// ==========================================
// KEMHA - Account Component
// User profile overview (auth-gated content)
// ==========================================

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { AppState, AuthActions, selectUser } from '../../../store';
import { HeaderComponent } from '../../../layout/header/header.component';
import { FooterComponent } from '../../../layout/footer/footer.component';
import { AppButtonComponent } from '../../../shared';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [RouterLink, HeaderComponent, FooterComponent, AppButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="account-page">
      <app-header />

      <main class="account-page__main">
        @if (user(); as u) {
          <div class="account-layout">
            <aside class="account-sidebar">
              <div class="account-avatar">{{ initials() }}</div>
              <h2>{{ u.firstName }} {{ u.lastName }}</h2>
              <p class="account-email">{{ u.email }}</p>

              <nav class="account-nav">
                <a routerLink="/account" class="account-nav__link account-nav__link--active">Profile</a>
                <a routerLink="/account/orders" class="account-nav__link">Orders</a>
                <a routerLink="/account/wishlist" class="account-nav__link">Wishlist</a>
              </nav>

              <app-button variant="ghost" size="sm" (clicked)="logout()">Sign Out</app-button>
            </aside>

            <section class="account-content">
              <h1>Profile</h1>
              <div class="profile-grid">
                <div class="profile-field">
                  <span class="profile-field__label">Name</span>
                  <span class="profile-field__value">{{ u.firstName }} {{ u.lastName }}</span>
                </div>
                <div class="profile-field">
                  <span class="profile-field__label">Email</span>
                  <span class="profile-field__value">{{ u.email }}</span>
                </div>
                <div class="profile-field">
                  <span class="profile-field__label">Roles</span>
                  <span class="profile-field__value">{{ u.roles.join(', ') }}</span>
                </div>
              </div>
            </section>
          </div>
        } @else {
          <div class="account-page__empty">
            <h2>Not signed in</h2>
            <p>Please sign in to view your account.</p>
            <a routerLink="/login" class="account-page__btn">Sign In</a>
          </div>
        }
      </main>

      <app-footer />
    </div>
  `,
  styles: `
    .account-page {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }
    .account-page__main {
      flex: 1;
      max-width: 1000px;
      width: 100%;
      margin: 0 auto;
      padding: 40px 20px;
    }
    .account-layout {
      display: grid;
      grid-template-columns: 260px 1fr;
      gap: 32px;
    }
    .account-sidebar {
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-lg);
      padding: 28px;
      text-align: center;
      align-self: start;
      position: sticky;
      top: 84px;
    }
    .account-avatar {
      width: 64px;
      height: 64px;
      margin: 0 auto 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      font-weight: 700;
      color: #fff;
      background: linear-gradient(135deg, var(--kemha-primary), var(--kemha-accent));
      border-radius: 50%;
    }
    .account-sidebar h2 {
      font-size: 18px;
      margin-bottom: 4px;
    }
    .account-email {
      font-size: 13px;
      color: var(--kemha-text-muted);
      margin-bottom: 20px;
      word-break: break-all;
    }
    .account-nav {
      display: flex;
      flex-direction: column;
      gap: 4px;
      margin-bottom: 20px;
      text-align: left;
    }
    .account-nav__link {
      padding: 10px 14px;
      font-size: 14px;
      font-weight: 500;
      color: var(--kemha-text-secondary);
      border-radius: var(--kemha-radius-md);
      text-decoration: none;
      transition: all var(--kemha-transition-fast);
    }
    .account-nav__link:hover {
      color: var(--kemha-text-primary);
      background: var(--kemha-bg-tertiary);
    }
    .account-nav__link--active {
      color: var(--kemha-accent-light);
      background: rgba(168, 85, 247, 0.12);
    }
    .account-content {
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-lg);
      padding: 32px;
    }
    .account-content h1 {
      font-size: 22px;
      margin-bottom: 24px;
    }
    .profile-grid {
      display: flex;
      flex-direction: column;
      gap: 18px;
      max-width: 480px;
    }
    .profile-field {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .profile-field__label {
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--kemha-text-muted);
    }
    .profile-field__value {
      font-size: 15px;
      color: var(--kemha-text-primary);
    }
    .account-page__empty {
      text-align: center;
      padding: 100px 20px;
      color: var(--kemha-text-secondary);
    }
    .account-page__empty h2 {
      color: var(--kemha-text-primary);
      margin-bottom: 8px;
    }
    .account-page__btn {
      display: inline-block;
      margin-top: 24px;
      padding: 12px 32px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      background: var(--kemha-primary);
      border-radius: var(--kemha-radius-full);
      text-decoration: none;
    }
    @media (max-width: 768px) {
      .account-layout {
        grid-template-columns: 1fr;
      }
      .account-sidebar {
        position: static;
      }
    }
  `,
})
export class AccountComponent {
  private readonly store = inject(Store<AppState>);

  protected readonly user = this.store.selectSignal(selectUser);

  protected initials(): string {
    const u = this.user();
    if (!u) {
      return '?';
    }
    return `${u.firstName.charAt(0)}${u.lastName.charAt(0)}`.toUpperCase();
  }

  protected logout(): void {
    this.store.dispatch(AuthActions.logout());
  }
}
