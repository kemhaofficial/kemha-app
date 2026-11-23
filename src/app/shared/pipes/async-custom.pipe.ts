// ==========================================
// KEMHA B2B Ecommerce - Async Custom Pipe
// Alternative to Angular's AsyncPipe with Signals support
// This is an impure pipe for arrays/objects that change reference
// Usage: {{ signal$ | asyncCustom }}
// ==========================================

import { Pipe, PipeTransform, NgZone, OnDestroy, inject, Signal } from '@angular/core';
import { Observable, Subscription, isObservable } from 'rxjs';

@Pipe({
  name: 'asyncCustom',
  standalone: true,
  pure: false,
})
export class AsyncCustomPipe implements PipeTransform, OnDestroy {
  private ngZone = inject(NgZone);
  private subscription: Subscription | null = null;
  private latestValue: any = null;

  transform(value: Observable<any> | Signal<any> | any): any {
    // Handle Signals
    if (isSignal(value)) {
      return value();
    }

    // Handle Observables
    if (isObservable(value)) {
      if (!this.subscription) {
        this.ngZone.runOutsideAngular(() => {
          this.subscription = (value as Observable<any>).subscribe({
            next: (v) => {
              this.latestValue = v;
              this.ngZone.run(() => {
                // Trigger change detection
              });
            },
            error: (err) => {
              console.error('AsyncCustomPipe: Error', err);
            },
          });
        });
      }
      return this.latestValue;
    }

    // Handle plain values
    return value;
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
      this.subscription = null;
    }
  }
}

// Helper function to check if value is a Signal
function isSignal(value: any): value is Signal<any> {
  return (
    value &&
    typeof value === 'function' &&
    typeof value['set'] === 'function' &&
    typeof value['update'] === 'function'
  );
}
