// ==========================================
// KEMHA - Not Found Component (404)
// ==========================================

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from '../../../layout/header/header.component';
import { FooterComponent } from '../../../layout/footer/footer.component';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink, HeaderComponent, FooterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="not-found-page">
      <app-header />
      <main class="not-found-page__main">
        <div class="not-found-card">
          <span class="not-found-card__code">404</span>
          <h1 class="not-found-card__title">Page Not Found</h1>
          <p class="not-found-card__text">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <a routerLink="/" class="not-found-card__btn">Back to Home</a>
        </div>
      </main>
      <app-footer />
    </div>
  `,
  styles: `
    .not-found-page {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }
    .not-found-page__main {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 48px 20px;
    }
    .not-found-card {
      text-align: center;
      max-width: 420px;
    }
    .not-found-card__code {
      display: block;
      font-size: 96px;
      font-weight: 800;
      line-height: 1;
      background: linear-gradient(135deg, var(--kemha-primary-light), var(--kemha-accent));
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    .not-found-card__title {
      font-size: 24px;
      font-weight: 700;
      color: var(--kemha-text-primary);
      margin: 12px 0 8px;
    }
    .not-found-card__text {
      font-size: 14px;
      color: var(--kemha-text-secondary);
      margin-bottom: 28px;
    }
    .not-found-card__btn {
      display: inline-block;
      padding: 12px 32px;
      font-size: 14px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      background: var(--kemha-primary);
      border-radius: var(--kemha-radius-full);
      text-decoration: none;
      transition: background var(--kemha-transition-fast);
    }
    .not-found-card__btn:hover {
      background: var(--kemha-primary-light);
    }
  `,
})
export class NotFoundComponent {}
