// ==========================================
// KEMHA B2B Ecommerce - Resolve Guard
// Pre-fetches data before route activation
// ==========================================

import { ResolveFn } from '@angular/router';
import { inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

export const resolveGuard: ResolveFn<any> = (route, state) => {
  // Get the data key from route data (e.g., 'product', 'user', etc.)
  const dataKey = route.data['resolveKey'] as string;

  if (!dataKey) {
    return of(null);
  }

  // Resolve data based on the key
  return resolveData(dataKey, route.params).pipe(
    catchError((error) => {
      console.error(`ResolveGuard: Error resolving ${dataKey}`, error);
      // Return null on error to allow route activation even if data fails to load
      return of(null);
    })
  );
};

/**
 * Resolve data based on key and route parameters
 * TODO: Replace with actual service calls when services are created
 */
function resolveData(
  dataKey: string,
  params: any
): Observable<any> {
  switch (dataKey) {
    case 'product':
      // TODO: const productService = inject(ProductService);
      // return productService.getProduct(params['id']);
      return of({ id: params['id'], name: 'Product', price: 100 });

    case 'products':
      // TODO: const productService = inject(ProductService);
      // return productService.getProducts();
      return of([
        { id: 1, name: 'Product 1', price: 100 },
        { id: 2, name: 'Product 2', price: 200 },
      ]);

    case 'user':
      // TODO: const userService = inject(UserService);
      // return userService.getCurrentUser();
      return of({ id: 1, name: 'User', email: 'user@example.com' });

    case 'cart':
      // TODO: const cartService = inject(CartService);
      // return cartService.getCart();
      return of({ items: [], total: 0 });

    default:
      console.warn(`ResolveGuard: Unknown data key: ${dataKey}`);
      return of(null);
  }
}
