// ==========================================
// KEMHA - Checkout Component
// Checkout form: contact, shipping addresses (FormArray), payment,
// order summary, Stripe checkout flow
// ==========================================

import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Store } from '@ngrx/store';
import { AppState, CartActions, selectCartItems, ProductsActions } from '../../../store';
import { CanComponentDeactivate } from '../../../core/guards';
import { NotificationService, OrderService, StorageService } from '../../../core/services';
import type { CheckoutRequest, Order } from '../../../core/services/order.service';
import { HeaderComponent } from '../../../layout/header/header.component';
import { FooterComponent } from '../../../layout/footer/footer.component';
import { AppButtonComponent } from '../../../shared';
import {
  FLAT_SHIPPING_RATE,
  FREE_SHIPPING_THRESHOLD,
  OrderSummaryComponent,
} from '../order-summary/order-summary.component';

/** Custom validator: Indian PIN code must be 6 digits */
function postalCodeValidator(control: AbstractControl): ValidationErrors | null {
  const value = (control.value as string)?.trim() ?? '';
  if (!value) {
    return null; // required() handles empties
  }
  return /^\d{6}$/.test(value) ? null : { invalidPostalCode: true };
}

/** Custom validator: address line can't be only whitespace/punctuation */
function meaningfulTextValidator(control: AbstractControl): ValidationErrors | null {
  const value = (control.value as string)?.trim() ?? '';
  if (!value) {
    return null;
  }
  return /[a-zA-Z0-9]/.test(value) ? null : { meaninglessText: true };
}

interface CheckoutAddressFormValue {
  firstName: string | null;
  lastName: string | null;
  address1: string | null;
  address2: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  country: string | null;
}

interface CheckoutFormValue {
  email: string | null;
  company: string | null;
  addresses: CheckoutAddressFormValue[];
  paymentMethod: string | null;
  notes: string | null;
}

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    RouterLink,
    ReactiveFormsModule,
    HeaderComponent,
    FooterComponent,
    AppButtonComponent,
    OrderSummaryComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="checkout-page">
      <app-header />

      <main class="checkout-page__main">
        <h1 class="checkout-page__title">Checkout</h1>

        @if (items().length === 0) {
          <div class="checkout-page__empty">
            <h2>Your cart is empty</h2>
            <p>Add some products before checking out.</p>
            <a routerLink="/products" class="checkout-page__empty-btn">Browse Products</a>
          </div>
        } @else {
          <form [formGroup]="form" (ngSubmit)="placeOrder()" class="checkout-page__layout">
            <div class="checkout-page__form">
              <!-- Contact -->
              <section class="checkout-section">
                <h2 class="checkout-section__title">Contact Information</h2>

                <div class="checkout-field">
                  <label for="email">Email *</label>
                  <input
                    id="email"
                    type="email"
                    formControlName="email"
                    placeholder="you@company.com"
                    [class.checkout-field--invalid]="email.invalid && email.touched"
                  />
                  @if (email.invalid && email.touched) {
                    <span class="checkout-field__error">
                      {{ email.errors?.['required'] ? 'Email is required' : 'Enter a valid email' }}
                    </span>
                  }
                </div>

                <div class="checkout-field">
                  <label for="company">Company Name</label>
                  <input id="company" type="text" formControlName="company" placeholder="Acme Corp" />
                </div>
              </section>

              <!-- Shipping Addresses (FormArray) -->
              <section class="checkout-section">
                <div class="checkout-section__header">
                  <h2 class="checkout-section__title">Shipping Addresses</h2>
                  <button type="button" class="checkout-section__add" (click)="addAddress()">
                    + Add Address
                  </button>
                </div>

                <div formArrayName="addresses" class="checkout-addresses">
                  @for (address of addresses.controls; track $index; let i = $index) {
                    <fieldset class="checkout-address" [formGroupName]="i">
                      <legend class="checkout-address__legend">Address {{ i + 1 }}</legend>

                      <div class="checkout-address__row">
                        <div class="checkout-field">
                          <label [for]="'firstName' + i">First Name *</label>
                          <input [id]="'firstName' + i" formControlName="firstName" />
                        </div>
                        <div class="checkout-field">
                          <label [for]="'lastName' + i">Last Name *</label>
                          <input [id]="'lastName' + i" formControlName="lastName" />
                        </div>
                      </div>

                      <div class="checkout-field">
                        <label [for]="'address1' + i">Address Line 1 *</label>
                        <input
                          [id]="'address1' + i"
                          formControlName="address1"
                          [class.checkout-field--invalid]="addressInvalid(i, 'address1')"
                        />
                        @if (addressInvalid(i, 'address1')) {
                          <span class="checkout-field__error">Street address is required</span>
                        }
                      </div>

                      <div class="checkout-field">
                        <label [for]="'address2' + i">Address Line 2</label>
                        <input [id]="'address2' + i" formControlName="address2" />
                      </div>

                      <div class="checkout-address__row">
                        <div class="checkout-field">
                          <label [for]="'city' + i">City *</label>
                          <input [id]="'city' + i" formControlName="city" />
                        </div>
                        <div class="checkout-field">
                          <label [for]="'state' + i">State *</label>
                          <input [id]="'state' + i" formControlName="state" />
                        </div>
                        <div class="checkout-field">
                          <label [for]="'zip' + i">PIN Code *</label>
                          <input
                            [id]="'zip' + i"
                            formControlName="zip"
                            placeholder="560001"
                            maxlength="6"
                            inputmode="numeric"
                            [class.checkout-field--invalid]="addressInvalid(i, 'zip')"
                          />
                          @if (addressInvalid(i, 'zip')) {
                            <span class="checkout-field__error">
                              {{ addresses.at(i).get('zip')?.errors?.['invalidPostalCode']
                                ? 'PIN code must be 6 digits'
                                : 'PIN code is required' }}
                            </span>
                          }
                        </div>
                      </div>

                      <div class="checkout-field">
                        <label [for]="'country' + i">Country *</label>
                        <input [id]="'country' + i" formControlName="country" />
                      </div>

                      @if (addresses.length > 1) {
                        <button
                          type="button"
                          class="checkout-address__remove"
                          (click)="removeAddress(i)"
                        >
                          Remove this address
                        </button>
                      }
                    </fieldset>
                  }
                </div>
              </section>

              <!-- Payment -->
              <section class="checkout-section">
                <h2 class="checkout-section__title">Payment Method</h2>

                <div class="checkout-payment">
                  <label class="checkout-payment__option">
                    <input type="radio" formControlName="paymentMethod" value="card" />
                    <span>Credit / Debit Card</span>
                  </label>
                </div>
                <p class="checkout-section__note">
                  Payments are processed securely via Stripe Checkout or direct order confirmation.
                </p>
              </section>

              <!-- Notes -->
              <section class="checkout-section">
                <h2 class="checkout-section__title">Order Notes</h2>
                <textarea
                  formControlName="notes"
                  rows="3"
                  placeholder="Delivery instructions, PO number, etc."
                ></textarea>
              </section>

              <app-button
                type="submit"
                variant="primary"
                size="lg"
                [loading]="isPlacingOrder()"
                [disabled]="form.invalid"
                class="checkout-page__submit"
              >
                Place Order
              </app-button>
              @if (form.invalid && form.touched) {
                <p class="checkout-page__form-error">
                  Please complete all required fields correctly.
                </p>
              }
            </div>

            <app-order-summary [items]="items()" />
          </form>
        }
      </main>

      <app-footer />
    </div>
  `,
  styles: `
    .checkout-page {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }

    .checkout-page__main {
      flex: 1;
      max-width: 1100px;
      width: 100%;
      margin: 0 auto;
      padding: 36px 20px 64px;
    }

    .checkout-page__title {
      font-size: 28px;
      font-weight: 700;
      color: var(--kemha-text-primary);
      margin-bottom: 28px;
    }

    .checkout-page__empty {
      text-align: center;
      padding: 100px 20px;
      color: var(--kemha-text-secondary);
    }
    .checkout-page__empty h2 {
      color: var(--kemha-text-primary);
      margin-bottom: 8px;
    }
    .checkout-page__empty-btn {
      display: inline-block;
      margin-top: 24px;
      padding: 13px 32px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      background: var(--kemha-primary);
      border-radius: var(--kemha-radius-full);
      text-decoration: none;
    }

    .checkout-page__layout {
      display: grid;
      grid-template-columns: 1fr 340px;
      gap: 32px;
      align-items: start;
    }

    .checkout-page__form {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .checkout-section {
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-lg);
      padding: 24px;
    }

    .checkout-section__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 18px;
    }

    .checkout-section__title {
      font-size: 17px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      margin-bottom: 18px;
    }
    .checkout-section__header .checkout-section__title {
      margin-bottom: 0;
    }

    .checkout-section__add {
      background: none;
      border: none;
      font-size: 13px;
      font-weight: 600;
      color: var(--kemha-accent-light);
      cursor: pointer;
      font-family: inherit;
    }
    .checkout-section__add:hover {
      text-decoration: underline;
    }

    .checkout-section__note {
      font-size: 12px;
      color: var(--kemha-text-muted);
      margin-top: 12px;
    }

    .checkout-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 14px;
      flex: 1;
    }
    .checkout-field:last-child {
      margin-bottom: 0;
    }

    .checkout-field label {
      font-size: 13px;
      font-weight: 500;
      color: var(--kemha-text-secondary);
    }

    .checkout-field input,
    .checkout-field textarea {
      padding: 11px 14px;
      font-family: inherit;
      font-size: 14px;
      color: var(--kemha-text-primary);
      background: var(--kemha-bg-secondary);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-md);
      transition: border-color var(--kemha-transition-fast);
    }
    .checkout-field input:focus,
    .checkout-field textarea:focus {
      outline: none;
      border-color: var(--kemha-primary-light);
    }
    .checkout-field--invalid {
      border-color: var(--kemha-error) !important;
    }

    .checkout-field__error {
      font-size: 12px;
      color: var(--kemha-error);
    }

    .checkout-addresses {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .checkout-address {
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-md);
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .checkout-address__legend {
      font-size: 13px;
      font-weight: 600;
      color: var(--kemha-text-secondary);
      padding: 0 6px;
    }

    .checkout-address__row {
      display: flex;
      gap: 12px;
    }
    .checkout-address__row .checkout-field {
      flex: 1;
      min-width: 0;
    }

    .checkout-address__remove {
      align-self: flex-start;
      margin-top: 8px;
      background: none;
      border: none;
      font-size: 13px;
      color: var(--kemha-error);
      cursor: pointer;
      font-family: inherit;
    }

    .checkout-payment {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .checkout-payment__option {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 14px;
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-md);
      cursor: pointer;
      font-size: 14px;
      color: var(--kemha-text-secondary);
      transition: border-color var(--kemha-transition-fast);
    }
    .checkout-payment__option:has(input:checked) {
      border-color: var(--kemha-primary-light);
      color: var(--kemha-text-primary);
    }
    .checkout-payment__option input {
      accent-color: var(--kemha-primary-light);
    }

    .checkout-page__submit {
      align-self: flex-start;
      min-width: 220px;
    }

    .checkout-page__form-error {
      font-size: 13px;
      color: var(--kemha-error);
    }

    @media (max-width: 900px) {
      .checkout-page__layout {
        grid-template-columns: 1fr;
      }
      .checkout-address__row {
        flex-direction: column;
        gap: 0;
      }
    }
  `,
})
export class CheckoutComponent implements OnInit, CanComponentDeactivate {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store<AppState>);
  private readonly router = inject(Router);
  private readonly notifications = inject(NotificationService);
  private readonly orderService = inject(OrderService);
  private readonly storage = inject(StorageService);

  protected readonly items = this.store.selectSignal(selectCartItems);
  protected readonly isPlacingOrder = signal(false);

  protected readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    company: [''],
    addresses: this.fb.array([this.createAddressGroup()]),
    paymentMethod: ['card', Validators.required],
    notes: [''],
  });

  ngOnInit(): void {
    if (this.items().length === 0) {
      this.router.navigate(['/cart']);
    }
  }

  // ==========================================
  // Form helpers
  // ==========================================

  protected get addresses(): FormArray {
    return this.form.get('addresses') as FormArray;
  }

  protected get email() {
    return this.form.get('email')!;
  }

  private createAddressGroup(): FormGroup {
    return this.fb.group({
      firstName: ['', [Validators.required, meaningfulTextValidator]],
      lastName: ['', [Validators.required, meaningfulTextValidator]],
      address1: ['', [Validators.required, meaningfulTextValidator]],
      address2: [''],
      city: ['', Validators.required],
      state: ['', Validators.required],
      zip: ['', [Validators.required, postalCodeValidator]],
      country: ['India', Validators.required],
    });
  }

  protected addAddress(): void {
    this.addresses.push(this.createAddressGroup());
    this.form.markAsDirty();
  }

  protected removeAddress(index: number): void {
    this.addresses.removeAt(index);
    this.form.markAsDirty();
  }

  protected addressInvalid(index: number, field: string): boolean {
    const control = this.addresses.at(index).get(field);
    return !!(control?.invalid && control.touched);
  }

  // ==========================================
  // Order placement (Stripe Checkout)
  // ==========================================

  protected placeOrder(): void {
    if (this.form.invalid || this.isPlacingOrder()) {
      this.form.markAllAsTouched();
      return;
    }

    const cartItems = this.items();
    if (cartItems.length === 0) {
      this.notifications.error('Your cart is empty.');
      return;
    }

    const formValue = this.form.getRawValue() as CheckoutFormValue;
    const firstAddress = formValue.addresses[0];
    if (!firstAddress) {
      this.notifications.error('Please add a shipping address.');
      return;
    }

    this.isPlacingOrder.set(true);

    const line1 = [firstAddress.address1, firstAddress.address2]
      .filter((value): value is string => !!value?.trim())
      .map((value) => value.trim())
      .join(' ');

    const contactName = [firstAddress.firstName, firstAddress.lastName]
      .filter((value): value is string => !!value?.trim())
      .map((value) => value.trim())
      .join(' ');
    const customerName = formValue.company?.trim() || contactName || undefined;
    const notes = formValue.notes?.trim() || undefined;

    const shippingAddress = {
      line1,
      city: firstAddress.city!.trim(),
      state: firstAddress.state!.trim(),
      postalCode: firstAddress.zip!.trim(),
      country: firstAddress.country?.trim() || 'India',
    };

    const checkoutRequest: CheckoutRequest = {
      customerEmail: formValue.email!.trim(),
      customerName,
      shippingAddress,
      notes,
      items: cartItems.map((item) => ({
        productId: item.productId,
        size: item.size,
        quantity: item.quantity,
      })),
    };

    const subtotal = cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const shipping =
      subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0
        ? 0
        : FLAT_SHIPPING_RATE;
    const total = subtotal + shipping;
    const currency = cartItems[0]?.currency || 'INR';

    this.orderService.checkout(checkoutRequest).subscribe({
      next: (response) => {
        const orderId =
          response.orderId || response.order?.id || response.orderNumber;
        const orderSnapshot: Order = {
          id: orderId,
          orderNumber: response.orderNumber || response.order?.orderNumber || orderId,
          customerEmail: checkoutRequest.customerEmail,
          customerName: contactName || customerName,
          shippingAddress,
          notes,
          items: cartItems.map((item) => ({
            productId: item.productId,
            size: item.size,
            sku: item.sku,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
          })),
          subtotal,
          shipping,
          tax: 0,
          total,
          currency,
          status: response.status ?? (response.checkoutUrl ? 'pending' : 'paid'),
          createdAt: new Date().toISOString(),
        };

        this.storage.setSession('last_checkout_order', orderSnapshot);

        if (response.checkoutUrl) {
          window.location.href = response.checkoutUrl;
          return;
        }

        const confirmedOrder: Order = response.order
          ? {
              ...orderSnapshot,
              ...response.order,
              customerName:
                response.order.customerName ?? orderSnapshot.customerName,
              shippingAddress:
                response.order.shippingAddress ?? orderSnapshot.shippingAddress,
              notes: response.order.notes ?? orderSnapshot.notes,
              items:
                response.order.items?.length
                  ? response.order.items
                  : orderSnapshot.items,
            }
          : orderSnapshot;

        this.isPlacingOrder.set(false);
        this.form.markAsPristine();
        this.store.dispatch(CartActions.clearCart());
        this.router.navigate(['/payment/success'], {
          queryParams: { order_id: confirmedOrder.id },
          state: { order: confirmedOrder },
        });
      },
      error: (error: HttpErrorResponse) => {
        this.isPlacingOrder.set(false);
        const apiError = error.error as { error?: string } | string | null;
        const message =
          typeof apiError === 'string' ? apiError : apiError?.error;
        
        // Handle insufficient stock errors specifically
        if (message && message.includes('Insufficient stock')) {
          this.notifications.error(message);
          // Refresh products to get updated stock
          this.store.dispatch(ProductsActions.loadProducts());
        } else {
          this.notifications.error(
            message || 'Failed to create order. Please try again.'
          );
        }
      },
    });
  }

  // ==========================================
  // CanDeactivate — warn on unsaved changes
  // ==========================================

  canDeactivate(): boolean {
    if (!this.form.dirty) {
      return true;
    }
    return confirm('You have unsaved checkout details. Leave anyway?');
  }
}
