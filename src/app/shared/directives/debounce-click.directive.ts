// ==========================================
// KEMHA B2B Ecommerce - Debounce Click Directive
// Prevents double clicks by debouncing click events
// Usage: <button appDebounceClick (debounceClick)="handleClick()">Click Me</button>
// ==========================================

import {
  Directive,
  EventEmitter,
  HostListener,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { Subject, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

@Directive({
  selector: '[appDebounceClick]',
  standalone: true,
})
export class DebounceClickDirective implements OnInit, OnDestroy {
  // Debounce time in milliseconds (default: 300ms)
  @Input() debounceTime = 300;

  // Debounced click event
  @Output() debounceClick = new EventEmitter();

  private clicks = new Subject();
  private subscription: Subscription | null = null;

  ngOnInit() {
    this.subscription = this.clicks
      .pipe(debounceTime(this.debounceTime))
      .subscribe((e) => this.debounceClick.emit(e));
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
  }

  @HostListener('click', ['$event'])
  clickEvent(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.clicks.next(event);
  }
}
