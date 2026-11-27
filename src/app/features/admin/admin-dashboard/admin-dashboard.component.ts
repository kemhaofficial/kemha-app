// ==========================================
// KEMHA - Admin Dashboard Component
// Overview page for admin panel
// ==========================================

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="admin-dashboard">
      <h1 class="admin-dashboard__title">Dashboard</h1>
      <p class="admin-dashboard__subtitle">Welcome to the KEMHA admin panel</p>

      <div class="admin-dashboard__cards">
        <a routerLink="/admin/products" class="admin-dashboard__card">
          <h3>Products</h3>
          <p>Manage your product catalog</p>
        </a>
      </div>
    </div>
  `,
  styles: `
    .admin-dashboard__title {
      font-size: 28px;
      font-weight: 700;
      color: var(--kemha-text-primary);
      margin-bottom: 8px;
    }

    .admin-dashboard__subtitle {
      font-size: 15px;
      color: var(--kemha-text-secondary);
      margin-bottom: 32px;
    }

    .admin-dashboard__cards {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 20px;
    }

    .admin-dashboard__card {
      display: block;
      padding: 24px;
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-lg);
      text-decoration: none;
      transition: border-color var(--kemha-transition-fast),
        transform var(--kemha-transition-fast);
    }

    .admin-dashboard__card:hover {
      border-color: var(--kemha-primary-light);
      transform: translateY(-2px);
    }

    .admin-dashboard__card h3 {
      font-size: 18px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      margin-bottom: 8px;
    }

    .admin-dashboard__card p {
      font-size: 14px;
      color: var(--kemha-text-secondary);
    }
  `,
})
export class AdminDashboardComponent {}
