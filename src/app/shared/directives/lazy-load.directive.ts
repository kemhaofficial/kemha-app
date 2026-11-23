// ==========================================
// KEMHA B2B Ecommerce - Lazy Load Directive
// Lazy loads images when they enter the viewport using Intersection Observer
// Usage: <img appLazyLoad [dataSrc]="imageUrl" [placeholder]="placeholderUrl" />
// ==========================================

import {
  Directive,
  ElementRef,
  HostListener,
  Input,
  OnDestroy,
  OnInit,
} from '@angular/core';

@Directive({
  selector: '[appLazyLoad]',
  standalone: true,
})
export class LazyLoadDirective implements OnInit, OnDestroy {
  // The actual image source to load
  @Input() dataSrc: string = '';

  // Optional placeholder image
  @Input() placeholder: string = '';

  // Intersection Observer root margin (default: '50px')
  @Input() rootMargin: string = '50px';

  // Intersection Observer threshold (default: 0.1)
  @Input() threshold: number = 0.1;

  private observer: IntersectionObserver | null = null;
  private hasLoaded = false;

  constructor(private el: ElementRef<HTMLImageElement>) {}

  ngOnInit() {
    // If Intersection Observer is not supported, load immediately
    if (!this.isIntersectionObserverSupported()) {
      this.loadImage();
      return;
    }

    // Set placeholder if provided
    if (this.placeholder) {
      this.el.nativeElement.src = this.placeholder;
    }

    // Create Intersection Observer
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !this.hasLoaded) {
            this.loadImage();
          }
        });
      },
      {
        rootMargin: this.rootMargin,
        threshold: this.threshold,
      }
    );

    // Start observing the element
    this.observer.observe(this.el.nativeElement);
  }

  private loadImage() {
    if (this.hasLoaded || !this.dataSrc) {
      return;
    }

    this.hasLoaded = true;

    // Create a new image to preload
    const img = new Image();
    img.src = this.dataSrc;

    img.onload = () => {
      this.el.nativeElement.src = this.dataSrc;
      this.el.nativeElement.classList.add('loaded');
      this.stopObserving();
    };

    img.onerror = () => {
      console.error(`Failed to load image: ${this.dataSrc}`);
      this.el.nativeElement.classList.add('error');
      this.stopObserving();
    };
  }

  private stopObserving() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }

  private isIntersectionObserverSupported(): boolean {
    return (
      'IntersectionObserver' in window &&
      'IntersectionObserverEntry' in window &&
      'intersectionRatio' in window.IntersectionObserverEntry.prototype
    );
  }

  @HostListener('error')
  onError() {
    this.el.nativeElement.classList.add('error');
  }

  ngOnDestroy() {
    this.stopObserving();
  }
}
