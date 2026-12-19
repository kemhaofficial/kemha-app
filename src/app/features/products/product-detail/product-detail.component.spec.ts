import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideStore, Store } from '@ngrx/store';
import { describe, it, expect, beforeEach } from 'vitest';
import { ProductDetailComponent } from './product-detail.component';
import { AppState, CartActions, ProductsActions, reducers, selectCartItems } from '../../../store';
import { Product } from '../../../store/products/state';
import { NotificationService } from '../../../core/services';

const MOCK_PRODUCT: Product = {
  id: 'prod-1',
  sku: 'TEE-101',
  name: 'Heavyweight Cotton Tee',
  description: 'Premium B2B bulk cotton t-shirt.',
  price: 799,
  currency: 'INR',
  imageUrls: [],
  isActive: true,
  sizes: [
    { size: 'XXL', stock: 0 },
    { size: 'M', stock: 3 },
    { size: 'L', stock: 10 },
  ],
};

describe('ProductDetailComponent', () => {
  let store: Store<AppState>;
  let notifications: NotificationService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductDetailComponent],
      providers: [provideRouter([]), provideStore(reducers)],
    }).compileComponents();

    store = TestBed.inject(Store<AppState>);
    notifications = TestBed.inject(NotificationService);
  });

  function createComponent() {
    const fixture = TestBed.createComponent(ProductDetailComponent);
    fixture.componentRef.setInput('id', MOCK_PRODUCT.id);
    store.dispatch(ProductsActions.loadProductSuccess({ product: MOCK_PRODUCT }));
    fixture.detectChanges();
    return fixture;
  }

  it('should disable quantity stepper and Add to Cart until a size is selected', () => {
    const fixture = createComponent();
    const el = fixture.nativeElement as HTMLElement;

    const decBtn = el.querySelector('button[aria-label="Decrease quantity"]') as HTMLButtonElement;
    const incBtn = el.querySelector('button[aria-label="Increase quantity"]') as HTMLButtonElement;
    const addBtn = el.querySelector('.product-detail__actions app-button button') as HTMLButtonElement;

    expect(decBtn.disabled).toBe(true);
    expect(incBtn.disabled).toBe(true);
    expect(addBtn.disabled).toBe(true);
  });

  it('should increment and decrement quantity clamped to available size stock and add selected quantity to cart', () => {
    const fixture = createComponent();
    const el = fixture.nativeElement as HTMLElement;

    const sizeMBtn = Array.from(el.querySelectorAll('.product-detail__size-btn')).find((b) =>
      b.textContent?.includes('M')
    ) as HTMLButtonElement;
    sizeMBtn.click();
    fixture.detectChanges();

    const decBtn = el.querySelector('button[aria-label="Decrease quantity"]') as HTMLButtonElement;
    const incBtn = el.querySelector('button[aria-label="Increase quantity"]') as HTMLButtonElement;
    const qtyValue = el.querySelector('.product-detail__qty-value') as HTMLElement;
    const addBtn = el.querySelector('.product-detail__actions app-button button') as HTMLButtonElement;

    expect(qtyValue.textContent?.trim()).toBe('1');
    expect(decBtn.disabled).toBe(true);
    expect(incBtn.disabled).toBe(false);

    // Increase to max stock (3)
    incBtn.click();
    incBtn.click();
    incBtn.click(); // Should clamp at 3
    fixture.detectChanges();

    expect(qtyValue.textContent?.trim()).toBe('3');
    expect(incBtn.disabled).toBe(true);

    // Decrease by 1 -> 2
    decBtn.click();
    fixture.detectChanges();
    expect(qtyValue.textContent?.trim()).toBe('2');

    // Add 2 units to cart
    addBtn.click();
    fixture.detectChanges();

    const cartItems = store.selectSignal(selectCartItems)();
    expect(cartItems.length).toBe(1);
    expect(cartItems[0].productId).toBe('prod-1');
    expect(cartItems[0].size).toBe('M');
    expect(cartItems[0].quantity).toBe(2);
    expect(notifications.notifications().length).toBe(1);
    expect(qtyValue.textContent?.trim()).toBe('1');
  });

  it('should prevent adding more units than remaining stock when item is already in cart', () => {
    store.dispatch(CartActions.addItem({ product: MOCK_PRODUCT, size: 'M', quantity: 3 }));
    const fixture = createComponent();
    const el = fixture.nativeElement as HTMLElement;

    const sizeMBtn = Array.from(el.querySelectorAll('.product-detail__size-btn')).find((b) =>
      b.textContent?.includes('M')
    ) as HTMLButtonElement;
    sizeMBtn.click();
    fixture.detectChanges();

    const addBtn = el.querySelector('.product-detail__actions app-button button') as HTMLButtonElement;
    expect(addBtn.disabled).toBe(true);
    expect(el.textContent).toContain('already in your cart');
  });
});
