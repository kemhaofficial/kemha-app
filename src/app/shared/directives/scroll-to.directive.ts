// ==========================================
// KEMHA B2B Ecommerce - Scroll To Directive
// Smoothly scrolls to an element when clicked
// Usage: <button appScrollTo="#section-id">Scroll to Section</button>
// Usage: <button appScrollTo [scrollTarget]="elementRef">Scroll to Element</button>
// ==========================================

import {
  Directive,
  ElementRef,
  HostListener,
  Input,
  OnInit,
} from '@angular/core';

@Directive({
  selector: '[appScrollTo]',
  standalone: true,
})
export class ScrollToDirective implements OnInit {
  // Target element ID (e.g., '#section-id')
  @Input() appScrollTo: string = '';

  // Alternative: ElementRef of target element
  @Input() scrollTarget: ElementRef<HTMLElement> | null = null;

  // Scroll offset in pixels (default: 0)
  @Input() scrollOffset: number = 0;

  // Scroll duration in milliseconds (default: 500)
  @Input() scrollDuration: number = 500;

  // Enable smooth scrolling (default: true)
  @Input() smoothScroll: boolean = true;

  constructor(private el: ElementRef<HTMLElement>) {}

  ngOnInit() {
    // If appScrollTo is used as an input with the same name as the selector
    // Angular uses the attribute value, so we need to handle it
    if (this.appScrollTo && !this.scrollTarget) {
      // The input value is already set by Angular
    }
  }

  @HostListener('click', ['$event'])
  onClick(event: Event) {
    event.preventDefault();
    this.scrollTo();
  }

  private scrollTo() {
    let targetElement: HTMLElement | null = null;

    // Get target element from ElementRef
    if (this.scrollTarget) {
      targetElement = this.scrollTarget.nativeElement;
    }
    // Get target element from ID selector
    else if (this.appScrollTo) {
      const selector = this.appScrollTo.startsWith('#')
        ? this.appScrollTo
        : `#${this.appScrollTo}`;
      targetElement = document.querySelector(selector);
    }

    if (!targetElement) {
      console.warn(
        `ScrollToDirective: Target element not found for selector: ${this.appScrollTo}`
      );
      return;
    }

    // Calculate scroll position with offset
    const targetPosition =
      targetElement.getBoundingClientRect().top + window.pageYOffset - this.scrollOffset;

    if (this.smoothScroll) {
      this.smoothScrollTo(targetPosition);
    } else {
      window.scrollTo(0, targetPosition);
    }
  }

  private smoothScrollTo(targetPosition: number) {
    const startPosition = window.pageYOffset;
    const distance = targetPosition - startPosition;
    const startTime = performance.now();

    const animateScroll = (currentTime: number) => {
      const elapsedTime = currentTime - startTime;
      const progress = Math.min(elapsedTime / this.scrollDuration, 1);

      // Easing function (ease-out cubic)
      const easeOut = 1 - Math.pow(1 - progress, 3);

      window.scrollTo(0, startPosition + distance * easeOut);

      if (progress < 1) {
        requestAnimationFrame(animateScroll);
      }
    };

    requestAnimationFrame(animateScroll);
  }
}
