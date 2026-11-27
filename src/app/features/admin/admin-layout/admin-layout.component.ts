// ==========================================
// KEMHA - Admin Layout Component
// Admin shell with sidebar navigation
// ==========================================

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AdminService } from '../../../core/services/admin.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="admin-layout">
      <aside class="admin-sidebar">
        <div class="admin-sidebar__header">
          <h1 class="admin-sidebar__logo">KEMHA Admin</h1>
        </div>

        <nav class="admin-sidebar__nav">
          <a
            routerLink="/admin"
            routerLinkActive="admin-sidebar__link--active"
            [routerLinkActiveOptions]="{ exact: true }"
            class="admin-sidebar__link"
          >
            Dashboard
          </a>
          <a
            routerLink="/admin/products"
            routerLinkActive="admin-sidebar__link--active"
            class="admin-sidebar__link"
          >
            Products
          </a>
        </nav>

        <div class="admin-sidebar__footer">
          <button type="button" class="admin-sidebar__logout" (click)="logout()">
            Logout
          </button>
          <a routerLink="/" class="admin-sidebar__store-link">
            ← Back to Store
          </a>
        </div>
      </aside>

      <main class="admin-content">
        <router-outlet />
      </main>
    </div>
  `,
  styles: `
    .admin-layout {
      display: flex;
      min-height: 100vh;
      background: var(--kemha-bg-primary);
    }

    .admin-sidebar {
      width: 240px;
      background: var(--kemha-bg-card);
      border-right: 1px solid var(--kemha-border);
      display: flex;
      flex-direction: column;
      position: fixed;
      top: 0;
      left: 0;
      bottom: 0;
      z-index: 100;
    }

    .admin-sidebar__header {
      padding: 24px 20px;
      border-bottom: 1px solid var(--kemha-border);
    }

    .admin-sidebar__logo {
      font-size: 20px;
      font-weight: 700;
      color: var(--kemha-text-primary);
    }

    .admin-sidebar__nav {
      flex: 1;
      padding: 20px 12px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .admin-sidebar__link {
      display: block;
      padding: 12px 16px;
      font-size: 14px;
      font-weight: 500;
      color: var(--kemha-text-secondary);
      text-decoration: none;
      border-radius: var(--kemha-radius-md);
      transition: all var(--kemha-transition-fast);
    }

    .admin-sidebar__link:hover {
      color: var(--kemha-text-primary);
      background: var(--kemha-bg-elevated);
    }

    .admin-sidebar__link--active {
      color: var(--kemha-accent-light);
      background: rgba(168, 85, 247, 0.1);
    }

    .admin-sidebar__footer {
      padding: 20px 12px;
      border-top: 1px solid var(--kemha-border);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .admin-sidebar__logout {
      width: 100%;
      padding: 12px 16px;
      font-family: inherit;
      font-size: 14px;
      font-weight: 500;
      color: var(--kemha-error);
      background: transparent;
      border: none;
      border-radius: var(--kemha-radius-md);
      cursor: pointer;
      text-align: left;
      transition: background var(--kemha-transition-fast);
    }

    .admin-sidebar__logout:hover {
      background: rgba(239, 68, 68, 0.1);
    }

    .admin-sidebar__store-link {
      display: block;
      padding: 12px 16px;
      font-size: 13px;
      color: var(--kemha-text-muted);
      text-decoration: none;
      text-align: center;
      transition: color var(--kemha-transition-fast);
    }

    .admin-sidebar__store-link:hover {
      color: var(--kemha-accent-light);
    }

    .admin-content {
      flex: 1;
      margin-left: 240px;
      padding: 32px;
      min-height: 100vh;
    }

    @media (max-width: 768px) {
      .admin-sidebar {
        transform: translateX(-100%);
        transition: transform var(--kemha-transition-base);
      }

      .admin-sidebar--open {
        transform: translateX(0);
      }

      .admin-content {
        margin-left: 0;
        padding: 20px;
      }
    }
  `,
})
export class AdminLayoutComponent {
  private readonly router = inject(Router);
  private readonly adminService = inject(AdminService);

  protected logout(): void {
    this.adminService.clearAdminKey();
    this.router.navigate(['/admin/login']);
  }
}
