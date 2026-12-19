import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideStore, Store } from '@ngrx/store';
import { of } from 'rxjs';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CheckoutComponent } from './checkout.component';
import { AppState, CartActions, reducers, selectCartItems } from '../../../store';
import { OrderService, StorageService } from '../../../core/services';
import { Product } from '../../../store/products/state';

const MOCK_PRODUCT: Product = {
  id: 'prod-1',
  sku: 'TEE-101',
  name: 'Heavyweight Cotton Tee',
  description: 'B2B tee',
  price: 1000,
  currency: 'INR',
  imageUrls: [],
  isActive: true,
  sizes: [{ size: 'M', stock: 20 }],
};

describe('CheckoutComponent', () => {
  let store: Store<AppState>;
  let router: Router;
  let orderServiceMock: { checkout: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    sessionStorage.clear();
    orderServiceMock = {
      checkout: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [CheckoutComponent],
      providers: [
        provideRouter([]),
        provideStore(reducers),
        { provide: OrderService, useValue: orderServiceMock },
      ],
    }).compileComponents();

    store = TestBed.inject(Store<AppState>);
    router = TestBed.inject(Router);
    store.dispatch(CartActions.addItem({ product: MOCK_PRODUCT, size: 'M', quantity: 2 }));
  });

  it('should default country to India and enforce 6-digit Indian PIN code validation', () => {
    const fixture = TestBed.createComponent(CheckoutComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance as unknown as {
      form: { get: (k: string) => unknown };
      addresses: { at: (i: number) => { get: (k: string) => { value: string; valid: boolean; setValue: (v: string) => void } } };
    };

    const address = component.addresses.at(0);
    expect(address.get('country').value).toBe('India');

    address.get('zip').setValue('12345'); // 5-digit US ZIP should fail
    expect(address.get('zip').valid).toBe(false);

    address.get('zip').setValue('560001'); // 6-digit Indian PIN should pass
    expect(address.get('zip').valid).toBe(true);
  });

  it('should navigate to /payment/success with order_id and clear cart for direct non-Stripe checkout', () => {
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    orderServiceMock.checkout.mockReturnValue(
      of({
        orderId: 'ord-123',
        orderNumber: 'KEMHA-2026-0001',
      })
    );

    const fixture = TestBed.createComponent(CheckoutComponent);
    fixture.detectChanges();

    const component = fixture.componentInstance as unknown as {
      form: { patchValue: (val: unknown) => void; dirty: boolean };
      addresses: { at: (i: number) => { patchValue: (val: unknown) => void } };
      placeOrder: () => void;
    };

    component.form.patchValue({
      email: 'buyer@company.in',
      company: 'KEMHA Textiles',
      notes: 'Deliver to warehouse gate 2',
    });
    component.addresses.at(0).patchValue({
      firstName: 'Aarav',
      lastName: 'Sharma',
      address1: '42 MG Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      zip: '560001',
      country: 'India',
    });

    component.placeOrder();

    expect(orderServiceMock.checkout).toHaveBeenCalledOnce();
    expect(store.selectSignal(selectCartItems)().length).toBe(0);
    expect(component.form.dirty).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith(
      ['/payment/success'],
      expect.objectContaining({
        queryParams: { order_id: 'ord-123' },
      })
    );

    const storage = TestBed.inject(StorageService);
    const saved = storage.getSession<{ orderNumber: string }>('last_checkout_order');
    expect(saved?.orderNumber).toBe('KEMHA-2026-0001');
  });
});
