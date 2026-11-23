// ==========================================
// KEMHA - Product Search Component
// Debounced search input for the products page
// ==========================================

import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { AppSearchComponent } from '../../../shared';

@Component({
  selector: 'app-product-search',
  standalone: true,
  imports: [AppSearchComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-search
      [placeholder]="placeholder()"
      [debounceMs]="debounceMs()"
      (search)="searchChange.emit($event)"
      (searchNow)="searchChange.emit($event)"
    />
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }
  `,
})
export class ProductSearchComponent {
  readonly placeholder = input('Search products by name or SKU...');
  readonly debounceMs = input(300);

  readonly searchChange = output<string>();
}
