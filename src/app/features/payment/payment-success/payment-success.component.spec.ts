import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { provideStore, Store } from '@ngrx/store';
import { of } from 'rxjs';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { PaymentSuccessComponent } from './payment-success.component';
import { AppState, CartActions, reducers, selectCartItems } from '../../../store';
import { Order, OrderService, StorageService } from '../../../core/services';
import { Product } from '../../../store/products/state';

const MOCK_ORDER: Order = {
  id: 'ord-999',
  orderNumber: 'KEMHA-2026-0099',
  customerEmail: 'buyer@company.in',
  customerName: 'Aarav Sharma',
  shippingAddress: {
    line1: '42 MG Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560001',
    country: 'India',
  },
  notes: 'Call before delivery',
  items: [
    {
      productId: 'prod-1',
      size: 'L',
      sku: 'TEE-101',
      name: 'Heavyweight Cotton Tee',
      price: 1500,
      quantity: 2,
    },
  ],
  subtotal: 3000,
  shipping: 2000,
  tax: 0,
  total: 5000,
  currency: 'INR',
  status: 'paid',
  createdAt: '2026-12-13T10:00:00.000Z',
};

const MOCK_PRODUCT: Product = {
  id: 'prod-1',
  sku: 'TEE-101',
  name: 'Heavyweight Cotton Tee',
  description: 'B2B tee',
  price: 1500,
  currency: 'INR',
  imageUrls: [],
  isActive: true,
  sizes: [{ size: 'L', stock: 10 }],
};

describe('PaymentSuccessComponent', () => {
  let orderServiceMock: {
    getOrderBySession: ReturnType<typeof vi.fn>;
    getOrder: ReturnType<typeof vi.fn>;
    notifyOrderPlaced: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    sessionStorage.clear();
    orderServiceMock = {
      getOrderBySession: vi.fn().mockReturnValue(of(MOCK_ORDER)),
      getOrder: vi.fn().mockReturnValue(of(MOCK_ORDER)),
      notifyOrderPlaced: vi
        .fn()
        .mockReturnValue(of({ customerEmailSent: true, adminEmailSent: true })),
    };
  });

  it('should render full order details, clear cart, trigger email once, and include Return to Home button', async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentSuccessComponent],
      providers: [
        provideRouter([]),
        provideStore(reducers),
        { provide: OrderService, useValue: orderServiceMock },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: convertToParamMap({ session_id: 'cs_test_123' }),
            },
          },
        },
      ],
    }).compileComponents();

    const store = TestBed.inject(Store<AppState>);
    store.dispatch(CartActions.addItem({ product: MOCK_PRODUCT, size: 'L', quantity: 2 }));

    const fixture = TestBed.createComponent(PaymentSuccessComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('KEMHA-2026-0099');
    expect(el.textContent).toContain('buyer@company.in');
    expect(el.textContent).toContain('42 MG Road');
    expect(el.textContent).toContain('Bengaluru, Karnataka 560001');
    expect(el.textContent).toContain('Heavyweight Cotton Tee');
    expect(el.textContent).toContain('Call before delivery');

    const homeBtn = el.querySelector('a[href="/"]') as HTMLAnchorElement;
    expect(homeBtn).toBeTruthy();
    expect(homeBtn.textContent?.trim()).toBe('Return to Home');

    expect(store.selectSignal(selectCartItems)().length).toBe(0);
    expect(orderServiceMock.notifyOrderPlaced).toHaveBeenCalledTimes(1);

    // Re-mounting for the same order should not resend emails
    const fixture2 = TestBed.createComponent(PaymentSuccessComponent);
    fixture2.detectChanges();
    expect(orderServiceMock.notifyOrderPlaced).toHaveBeenCalledTimes(1);
  });

  it('should fall back to session checkout snapshot when direct order_id API lookup fails', async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentSuccessComponent],
      providers: [
        provideRouter([]),
        provideStore(reducers),
        { provide: OrderService, useValue: orderServiceMock },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: convertToParamMap({ order_id: 'ord-999' }),
            },
          },
        },
      ],
    }).compileComponents();

    const storage = TestBed.inject(StorageService);
    storage.setSession('last_checkout_order', MOCK_ORDER);

    const fixture = TestBed.createComponent(PaymentSuccessComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('KEMHA-2026-0099');
    expect(orderServiceMock.getOrder).toHaveBeenCalledWith('ord-999');
  });
});
