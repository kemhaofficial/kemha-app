// ==========================================
// KEMHA B2B Ecommerce - Ripple Effect Directive
// Creates a Material Design-like ripple effect on click
// Usage: <button appRipple>Click Me</button>
// Usage: <button appRipple [rippleColor]="'rgba(255,255,255,0.3)'">Click Me</button>
// ==========================================

import {
  Directive,
  ElementRef,
  HostListener,
  Input,
  Renderer2,
  OnDestroy,
  OnInit,
} from '@angular/core';

@Directive({
  selector: '[appRipple]',
  standalone: true,
})
export class RippleEffectDirective implements OnInit, OnDestroy {
  // Ripple color (default: rgba(255, 255, 255, 0.3))
  @Input() rippleColor: string = 'rgba(255, 255, 255, 0.3)';

  // Ripple duration in milliseconds (default: 600)
  @Input() rippleDuration: number = 600;

  // Enable ripple effect (default: true)
  @Input() rippleEnabled: boolean = true;

  // Ripple size multiplier (default: 2)
  @Input() rippleSizeMultiplier: number = 2;

  constructor(
    private el: ElementRef<HTMLElement>,
    private renderer: Renderer2
  ) {}

  ngOnInit() {
    // Set position relative if not already set (Renderer2 has no getStyle)
    const inlinePosition = this.el.nativeElement.style.position;
    const computed =
      typeof window !== 'undefined'
        ? window.getComputedStyle(this.el.nativeElement).position
        : inlinePosition;
    if (computed !== 'relative' && computed !== 'absolute') {
      this.renderer.setStyle(this.el.nativeElement, 'position', 'relative');
    }

    // Set overflow hidden
    this.renderer.setStyle(this.el.nativeElement, 'overflow', 'hidden');
  }

  @HostListener('click', ['$event'])
  onClick(event: MouseEvent) {
    if (!this.rippleEnabled) {
      return;
    }

    this.createRipple(event);
  }

  private createRipple(event: MouseEvent) {
    const element = this.el.nativeElement;
    const rect = element.getBoundingClientRect();

    // Calculate ripple position relative to the element
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Calculate ripple size (should cover the entire element)
    const size = Math.max(rect.width, rect.height) * this.rippleSizeMultiplier;

    // Create ripple element
    const ripple = this.renderer.createElement('span');
    this.renderer.addClass(ripple, 'ripple');
    this.renderer.setStyle(ripple, 'position', 'absolute');
    this.renderer.setStyle(ripple, 'border-radius', '50%');
    this.renderer.setStyle(ripple, 'transform', 'scale(0)');
    this.renderer.setStyle(ripple, 'background', this.rippleColor);
    this.renderer.setStyle(ripple, 'pointer-events', 'none');
    this.renderer.setStyle(ripple, 'width', `${size}px`);
    this.renderer.setStyle(ripple, 'height', `${size}px`);
    this.renderer.setStyle(ripple, 'left', `${x - size / 2}px`);
    this.renderer.setStyle(ripple, 'top', `${y - size / 2}px`);

    // Add ripple to element
    this.renderer.appendChild(element, ripple);

    // Animate ripple
    requestAnimationFrame(() => {
      this.renderer.setStyle(
        ripple,
        'transition',
        `transform ${this.rippleDuration}ms ease-out, opacity ${this.rippleDuration}ms ease-out`
      );
      this.renderer.setStyle(ripple, 'transform', 'scale(1)');
      this.renderer.setStyle(ripple, 'opacity', '0');
    });

    // Remove ripple after animation
    setTimeout(() => {
      if (ripple.parentNode) {
        this.renderer.removeChild(element, ripple);
      }
    }, this.rippleDuration);
  }

  ngOnDestroy() {
    // Clean up any remaining ripples
    const ripples = this.el.nativeElement.querySelectorAll('.ripple');
    Array.from(ripples).forEach((ripple) => {
      this.renderer.removeChild(this.el.nativeElement, ripple);
    });
  }
}
