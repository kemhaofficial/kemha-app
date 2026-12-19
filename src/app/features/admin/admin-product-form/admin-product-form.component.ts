// ==========================================
// KEMHA - Admin Product Form Component
// Create/edit product with sizes and images
// ==========================================

import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  input,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminService, CreateProductPayload } from '../../../core/services/admin.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Product, ProductSize } from '../../../store/products/state';

const SIZES: ProductSize['size'][] = ['M', 'L', 'XL', 'XXL'];

@Component({
  selector: 'app-admin-product-form',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="admin-form">
      <div class="admin-form__header">
        <a routerLink="/admin/products" class="admin-form__back">← Back to Products</a>
        <h1 class="admin-form__title">{{ isEdit() ? 'Edit Product' : 'Add Product' }}</h1>
      </div>

      <form [formGroup]="form" (ngSubmit)="submit()" class="admin-form__body">
        <!-- Basic Info -->
        <section class="admin-form__section">
          <h2>Basic Information</h2>

          <div class="admin-form__row">
            <div class="admin-form__field">
              <label for="sku">SKU *</label>
              <input id="sku" type="text" formControlName="sku" placeholder="TEE-0001" />
            </div>

            <div class="admin-form__field">
              <label for="name">Name *</label>
              <input id="name" type="text" formControlName="name" placeholder="Classic T-Shirt" />
            </div>
          </div>

          <div class="admin-form__field">
            <label for="description">Description</label>
            <textarea
              id="description"
              formControlName="description"
              rows="4"
              placeholder="Product description..."
            ></textarea>
          </div>

          <div class="admin-form__row">
            <div class="admin-form__field">
              <label for="price">Price ({{ form.get('currency')?.value || 'INR' }}) *</label>
              <input id="price" type="number" formControlName="price" min="0" step="0.01" />
            </div>

            <div class="admin-form__field">
              <label for="currency">Currency</label>
              <select id="currency" formControlName="currency">
                <option value="INR">INR</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
              </select>
            </div>

            <div class="admin-form__field admin-form__field--checkbox">
              <label class="admin-form__checkbox">
                <input type="checkbox" formControlName="isActive" />
                <span>Active</span>
              </label>
            </div>
          </div>
        </section>

        <!-- Image URLs -->
        <section class="admin-form__section">
          <h2>Images</h2>
          <p class="admin-form__hint">Add up to 10 image URLs. First image is the main image.</p>

          <div formArrayName="imageUrls" class="admin-form__images">
            @for (url of imageUrls.controls; track $index; let i = $index) {
              <div class="admin-form__image-row">
                <input
                  type="url"
                  [formControlName]="i"
                  placeholder="https://example.com/image.jpg"
                />
                @if (imageUrls.length > 1) {
                  <button
                    type="button"
                    class="admin-form__remove-btn"
                    (click)="removeImage(i)"
                  >
                    ×
                  </button>
                }
              </div>
            }
          </div>

          @if (imageUrls.length < 10) {
            <button type="button" class="admin-form__add-btn" (click)="addImage()">
              + Add Image URL
            </button>
          }
        </section>

        <!-- Sizes & Stock -->
        <section class="admin-form__section">
          <h2>Sizes & Stock</h2>
          <p class="admin-form__hint">Set stock for each size. Set to 0 to mark as out of stock.</p>

          <div formArrayName="sizes" class="admin-form__sizes">
            @for (size of sizes.controls; track $index; let i = $index) {
              <div class="admin-form__size-row" [formGroupName]="i">
                <span class="admin-form__size-label">{{ size.get('size')?.value }}</span>
                <input
                  type="number"
                  formControlName="stock"
                  min="0"
                  placeholder="0"
                  class="admin-form__size-stock"
                />
              </div>
            }
          </div>
        </section>

        <!-- Actions -->
        <div class="admin-form__actions">
          <button
            type="submit"
            class="admin-form__submit"
            [disabled]="isLoading() || form.invalid"
          >
            @if (isLoading()) {
              Saving...
            } @else {
              {{ isEdit() ? 'Update Product' : 'Create Product' }}
            }
          </button>
          <a routerLink="/admin/products" class="admin-form__cancel">Cancel</a>
        </div>
      </form>
    </div>
  `,
  styles: `
    .admin-form__header {
      margin-bottom: 32px;
    }

    .admin-form__back {
      display: inline-block;
      font-size: 13px;
      color: var(--kemha-text-muted);
      text-decoration: none;
      margin-bottom: 12px;
    }

    .admin-form__back:hover {
      color: var(--kemha-accent-light);
    }

    .admin-form__title {
      font-size: 26px;
      font-weight: 700;
      color: var(--kemha-text-primary);
    }

    .admin-form__body {
      display: flex;
      flex-direction: column;
      gap: 32px;
      max-width: 800px;
    }

    .admin-form__section {
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-lg);
      padding: 24px;
    }

    .admin-form__section h2 {
      font-size: 17px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      margin-bottom: 20px;
    }

    .admin-form__hint {
      font-size: 13px;
      color: var(--kemha-text-muted);
      margin-bottom: 16px;
    }

    .admin-form__row {
      display: flex;
      gap: 16px;
      margin-bottom: 16px;
    }

    .admin-form__field {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 16px;
    }

    .admin-form__field:last-child {
      margin-bottom: 0;
    }

    .admin-form__field--checkbox {
      justify-content: flex-end;
      padding-bottom: 8px;
    }

    .admin-form__field label {
      font-size: 13px;
      font-weight: 500;
      color: var(--kemha-text-secondary);
    }

    .admin-form__field input,
    .admin-form__field textarea,
    .admin-form__field select {
      padding: 11px 14px;
      font-family: inherit;
      font-size: 14px;
      color: var(--kemha-text-primary);
      background: var(--kemha-bg-secondary);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-md);
    }

    .admin-form__field input:focus,
    .admin-form__field textarea:focus,
    .admin-form__field select:focus {
      outline: none;
      border-color: var(--kemha-primary-light);
    }

    .admin-form__checkbox {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      color: var(--kemha-text-primary);
      cursor: pointer;
    }

    .admin-form__checkbox input {
      width: 18px;
      height: 18px;
      accent-color: var(--kemha-primary-light);
    }

    .admin-form__images {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 16px;
    }

    .admin-form__image-row {
      display: flex;
      gap: 8px;
    }

    .admin-form__image-row input {
      flex: 1;
      padding: 10px 14px;
      font-family: inherit;
      font-size: 14px;
      color: var(--kemha-text-primary);
      background: var(--kemha-bg-secondary);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-md);
    }

    .admin-form__image-row input:focus {
      outline: none;
      border-color: var(--kemha-primary-light);
    }

    .admin-form__remove-btn {
      width: 40px;
      height: 40px;
      font-size: 20px;
      color: var(--kemha-error);
      background: rgba(239, 68, 68, 0.1);
      border: none;
      border-radius: var(--kemha-radius-md);
      cursor: pointer;
      transition: background var(--kemha-transition-fast);
    }

    .admin-form__remove-btn:hover {
      background: rgba(239, 68, 68, 0.2);
    }

    .admin-form__add-btn {
      padding: 10px 18px;
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      color: var(--kemha-accent-light);
      background: transparent;
      border: 1px dashed var(--kemha-border-light);
      border-radius: var(--kemha-radius-md);
      cursor: pointer;
      transition: all var(--kemha-transition-fast);
    }

    .admin-form__add-btn:hover {
      border-color: var(--kemha-primary-light);
      background: rgba(168, 85, 247, 0.05);
    }

    .admin-form__sizes {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
    }

    .admin-form__size-row {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 12px;
      background: var(--kemha-bg-secondary);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-md);
    }

    .admin-form__size-label {
      font-size: 14px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      text-align: center;
    }

    .admin-form__size-stock {
      padding: 8px 10px;
      font-family: inherit;
      font-size: 14px;
      text-align: center;
      color: var(--kemha-text-primary);
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-sm);
    }

    .admin-form__size-stock:focus {
      outline: none;
      border-color: var(--kemha-primary-light);
    }

    .admin-form__actions {
      display: flex;
      gap: 16px;
      align-items: center;
    }

    .admin-form__submit {
      padding: 14px 32px;
      font-family: inherit;
      font-size: 15px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      background: var(--kemha-primary);
      border: none;
      border-radius: var(--kemha-radius-md);
      cursor: pointer;
      transition: background var(--kemha-transition-fast);
    }

    .admin-form__submit:hover:not(:disabled) {
      background: var(--kemha-primary-light);
    }

    .admin-form__submit:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .admin-form__cancel {
      font-size: 14px;
      color: var(--kemha-text-secondary);
      text-decoration: none;
    }

    .admin-form__cancel:hover {
      color: var(--kemha-text-primary);
    }

    @media (max-width: 768px) {
      .admin-form__row {
        flex-direction: column;
        gap: 0;
      }
      .admin-form__sizes {
        grid-template-columns: repeat(2, 1fr);
      }
    }
  `,
})
export class AdminProductFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly adminService = inject(AdminService);
  private readonly notifications = inject(NotificationService);

  readonly id = input<string>();

  protected readonly isEdit = signal(false);
  protected readonly isLoading = signal(false);
  protected readonly product = signal<Product | null>(null);

  protected readonly form = this.fb.group({
    sku: ['', Validators.required],
    name: ['', Validators.required],
    description: [''],
    price: [0, [Validators.required, Validators.min(0)]],
    currency: ['INR'],
    isActive: [true],
    imageUrls: this.fb.array([this.fb.control('')]),
    sizes: this.fb.array(
      SIZES.map((size) =>
        this.fb.group({
          size: [size],
          stock: [0, [Validators.required, Validators.min(0)]],
        })
      )
    ),
  });

  protected get imageUrls() {
    return this.form.get('imageUrls') as FormArray;
  }

  protected get sizes() {
    return this.form.get('sizes') as FormArray;
  }

  ngOnInit(): void {
    const productId = this.route.snapshot.paramMap.get('id');
    if (productId) {
      this.isEdit.set(true);
      this.loadProduct(productId);
    }
  }

  private loadProduct(id: string): void {
    this.isLoading.set(true);
    this.adminService.getAllProducts().subscribe({
      next: (response) => {
        const product = response.data.find((p) => p.id === id);
        if (product) {
          this.product.set(product);
          this.patchForm(product);
        }
        this.isLoading.set(false);
      },
      error: () => {
        this.notifications.error('Failed to load product');
        this.isLoading.set(false);
      },
    });
  }

  private patchForm(product: Product): void {
    this.form.patchValue({
      sku: product.sku,
      name: product.name,
      description: product.description,
      price: product.price,
      currency: product.currency,
      isActive: product.isActive,
    });

    // Patch image URLs
    this.imageUrls.clear();
    product.imageUrls.forEach((url) => {
      this.imageUrls.push(this.fb.control(url));
    });
    if (this.imageUrls.length === 0) {
      this.imageUrls.push(this.fb.control(''));
    }

    // Patch sizes
    product.sizes.forEach((sizeData) => {
      const sizeGroup = this.sizes.controls.find(
        (c) => c.get('size')?.value === sizeData.size
      );
      if (sizeGroup) {
        sizeGroup.patchValue({ stock: sizeData.stock });
      }
    });
  }

  protected addImage(): void {
    if (this.imageUrls.length < 10) {
      this.imageUrls.push(this.fb.control(''));
    }
  }

  protected removeImage(index: number): void {
    if (this.imageUrls.length > 1) {
      this.imageUrls.removeAt(index);
    }
  }

  protected submit(): void {
    if (this.form.invalid || this.isLoading()) {
      this.form.markAllAsTouched();
      return;
    }

    const formValue = this.form.getRawValue();

    // Filter out empty image URLs
    const imageUrls = (formValue.imageUrls as string[]).filter((url) => url.trim());

    // Build sizes array
    const sizes: ProductSize[] = (formValue.sizes as Array<{ size: string; stock: number }>).map(
      (s) => ({ size: s.size as ProductSize['size'], stock: s.stock })
    );

    const payload: CreateProductPayload = {
      sku: formValue.sku!,
      name: formValue.name!,
      description: formValue.description || '',
      price: formValue.price!,
      currency: formValue.currency || 'INR',
      imageUrls,
      isActive: formValue.isActive ?? true,
      sizes,
    };

    this.isLoading.set(true);

    if (this.isEdit() && this.product()) {
      this.adminService.updateProduct(this.product()!.id, payload).subscribe({
        next: () => {
          this.notifications.success('Product updated');
          this.isLoading.set(false);
          this.router.navigate(['/admin/products']);
        },
        error: (err) => {
          this.notifications.error(err.error?.error || 'Failed to update product');
          this.isLoading.set(false);
        },
      });
    } else {
      this.adminService.createProduct(payload).subscribe({
        next: () => {
          this.notifications.success('Product created');
          this.isLoading.set(false);
          this.router.navigate(['/admin/products']);
        },
        error: (err) => {
          this.notifications.error(err.error?.error || 'Failed to create product');
          this.isLoading.set(false);
        },
      });
    }
  }
}
