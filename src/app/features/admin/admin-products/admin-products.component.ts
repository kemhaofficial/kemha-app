// ==========================================
// KEMHA - Admin Products Component
// List all products with edit/delete actions
// ==========================================

import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../../core/services/admin.service';
import { Product } from '../../../store/products/state';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="admin-products">
      <div class="admin-products__header">
        <div>
          <h1 class="admin-products__title">Products</h1>
          <p class="admin-products__count">{{ products().length }} products</p>
        </div>
        <a routerLink="/admin/products/new" class="admin-products__add">
          + Add Product
        </a>
      </div>

      @if (isLoading()) {
        <div class="admin-products__loading">Loading products...</div>
      } @else if (products().length === 0) {
        <div class="admin-products__empty">
          <p>No products found.</p>
        </div>
      } @else {
        <div class="admin-products__table-wrapper">
          <table class="admin-products__table">
            <thead>
              <tr>
                <th>Image</th>
                <th>SKU</th>
                <th>Name</th>
                <th>Price</th>
                <th>Sizes</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (product of products(); track product.id) {
                <tr>
                  <td>
                    <div
                      class="admin-products__thumb"
                      [style.backgroundImage]="imageStyle(product)"
                    ></div>
                  </td>
                  <td>{{ product.sku }}</td>
                  <td>{{ product.name }}</td>
                  <td>{{ product.price | currency: product.currency }}</td>
                  <td>
                    @for (size of product.sizes; track size.size) {
                      <span class="admin-products__size" [class.admin-products__size--out]="size.stock === 0">
                        {{ size.size }}:{{ size.stock }}
                      </span>
                    }
                  </td>
                  <td>
                    <span
                      class="admin-products__status"
                      [class.admin-products__status--active]="product.isActive"
                    >
                      {{ product.isActive ? 'Active' : 'Inactive' }}
                    </span>
                  </td>
                  <td>
                    <div class="admin-products__actions">
                      <a
                        [routerLink]="['/admin/products', product.id, 'edit']"
                        class="admin-products__action admin-products__action--edit"
                      >
                        Edit
                      </a>
                      <button
                        type="button"
                        class="admin-products__action admin-products__action--delete"
                        (click)="confirmDelete(product)"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: `
    .admin-products__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 24px;
    }

    .admin-products__title {
      font-size: 26px;
      font-weight: 700;
      color: var(--kemha-text-primary);
    }

    .admin-products__count {
      font-size: 14px;
      color: var(--kemha-text-muted);
      margin-top: 4px;
    }

    .admin-products__add {
      padding: 11px 24px;
      font-size: 14px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      background: var(--kemha-primary);
      border-radius: var(--kemha-radius-md);
      text-decoration: none;
      transition: background var(--kemha-transition-fast);
    }

    .admin-products__add:hover {
      background: var(--kemha-primary-light);
    }

    .admin-products__loading,
    .admin-products__empty {
      padding: 60px 20px;
      text-align: center;
      color: var(--kemha-text-muted);
    }

    .admin-products__table-wrapper {
      overflow-x: auto;
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-lg);
    }

    .admin-products__table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
    }

    .admin-products__table th {
      text-align: left;
      padding: 14px 16px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--kemha-text-muted);
      border-bottom: 1px solid var(--kemha-border);
      background: var(--kemha-bg-secondary);
    }

    .admin-products__table td {
      padding: 14px 16px;
      color: var(--kemha-text-secondary);
      border-bottom: 1px solid var(--kemha-border);
      vertical-align: middle;
    }

    .admin-products__table tr:last-child td {
      border-bottom: none;
    }

    .admin-products__table tr:hover td {
      background: var(--kemha-bg-elevated);
    }

    .admin-products__thumb {
      width: 48px;
      height: 48px;
      border-radius: var(--kemha-radius-sm);
      background-size: cover;
      background-position: center;
      background-color: var(--kemha-bg-tertiary);
    }

    .admin-products__size {
      display: inline-block;
      margin-right: 6px;
      padding: 2px 8px;
      font-size: 11px;
      font-weight: 600;
      background: var(--kemha-bg-tertiary);
      border-radius: var(--kemha-radius-sm);
      color: var(--kemha-text-secondary);
    }

    .admin-products__size--out {
      color: var(--kemha-error);
      text-decoration: line-through;
    }

    .admin-products__status {
      display: inline-block;
      padding: 4px 10px;
      font-size: 12px;
      font-weight: 600;
      border-radius: var(--kemha-radius-full);
      background: rgba(239, 68, 68, 0.15);
      color: var(--kemha-error);
    }

    .admin-products__status--active {
      background: rgba(34, 197, 94, 0.15);
      color: var(--kemha-success);
    }

    .admin-products__actions {
      display: flex;
      gap: 8px;
    }

    .admin-products__action {
      padding: 6px 14px;
      font-size: 13px;
      font-weight: 500;
      border-radius: var(--kemha-radius-sm);
      cursor: pointer;
      text-decoration: none;
      border: none;
      font-family: inherit;
      transition: all var(--kemha-transition-fast);
    }

    .admin-products__action--edit {
      color: var(--kemha-accent-light);
      background: rgba(168, 85, 247, 0.1);
    }

    .admin-products__action--edit:hover {
      background: rgba(168, 85, 247, 0.2);
    }

    .admin-products__action--delete {
      color: var(--kemha-error);
      background: rgba(239, 68, 68, 0.1);
    }

    .admin-products__action--delete:hover {
      background: rgba(239, 68, 68, 0.2);
    }
  `,
})
export class AdminProductsComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  private readonly notifications = inject(NotificationService);

  protected readonly products = signal<Product[]>([]);
  protected readonly isLoading = signal(false);

  ngOnInit(): void {
    this.loadProducts();
  }

  protected loadProducts(): void {
    this.isLoading.set(true);
    this.adminService.getAllProducts().subscribe({
      next: (response) => {
        this.products.set(response.data);
        this.isLoading.set(false);
      },
      error: () => {
        this.notifications.error('Failed to load products');
        this.isLoading.set(false);
      },
    });
  }

  protected confirmDelete(product: Product): void {
    if (confirm(`Delete "${product.name}"? This cannot be undone.`)) {
      this.adminService.deleteProduct(product.id).subscribe({
        next: () => {
          this.notifications.success('Product deleted');
          this.loadProducts();
        },
        error: () => {
          this.notifications.error('Failed to delete product');
        },
      });
    }
  }

  protected imageStyle(product: Product): string {
    if (product.imageUrls && product.imageUrls.length > 0 && product.imageUrls[0]) {
      return `url("${encodeURI(product.imageUrls[0])}")`;
    }
    return 'linear-gradient(135deg, #4c1d95, #7c3aed)';
  }
}
