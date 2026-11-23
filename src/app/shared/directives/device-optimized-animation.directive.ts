// ==========================================
// KEMHA B2B Ecommerce - Device Optimized Animation Directive
// Adjusts animations based on device type for optimal performance
// Usage: <div appDeviceOptimizedAnimation [animationClass]="'fade-in'">Content</div>
// ==========================================

import {
  Directive,
  ElementRef,
  HostListener,
  Input,
  OnInit,
  OnDestroy,
  Renderer2,
} from '@angular/core';

// Device types
export enum DeviceType {
  DESKTOP = 'desktop',
  MOBILE = 'mobile',
  TABLET = 'tablet',
  IOS = 'ios',
  ANDROID = 'android',
}

@Directive({
  selector: '[appDeviceOptimizedAnimation]',
  standalone: true,
})
export class DeviceOptimizedAnimationDirective implements OnInit, OnDestroy {
  // Animation class to apply
  @Input() animationClass: string = '';

  // Disable animations on low-end devices
  @Input() disableOnLowEnd: boolean = true;

  // Custom device type override (for testing)
  @Input() deviceTypeOverride: DeviceType | null = null;

  // Animation duration multiplier (lower = faster)
  @Input() durationMultiplier: number = 1;

  private deviceType: DeviceType = DeviceType.DESKTOP;
  private isLowEndDevice: boolean = false;
  private resizeObserver: ResizeObserver | null = null;

  constructor(
    private el: ElementRef<HTMLElement>,
    private renderer: Renderer2
  ) {}

  ngOnInit() {
    this.detectDevice();
    this.checkDevicePerformance();
    this.applyOptimizations();
  }

  private detectDevice(): DeviceType {
    if (this.deviceTypeOverride) {
      this.deviceType = this.deviceTypeOverride;
      return this.deviceType;
    }

    const userAgent = navigator.userAgent.toLowerCase();
    const screenWidth = window.innerWidth;

    // Detect iOS
    if (/iphone|ipad|ipod/.test(userAgent)) {
      this.deviceType = DeviceType.IOS;
    }
    // Detect Android
    else if (/android/.test(userAgent)) {
      this.deviceType = DeviceType.ANDROID;
    }
    // Detect tablet
    else if (screenWidth >= 768 && screenWidth < 1024) {
      this.deviceType = DeviceType.TABLET;
    }
    // Detect mobile
    else if (screenWidth < 768) {
      this.deviceType = DeviceType.MOBILE;
    }
    // Default to desktop
    else {
      this.deviceType = DeviceType.DESKTOP;
    }

    return this.deviceType;
  }

  private checkDevicePerformance() {
    // Check if device is low-end based on hardware concurrency
    const cores = navigator.hardwareConcurrency || 4;
    const memory = (navigator as any).deviceMemory || 4;

    // Low-end device: < 4 cores or < 2GB RAM
    this.isLowEndDevice = cores < 4 || memory < 2;

    // Additional check for reduced motion preference
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      this.isLowEndDevice = true;
    }
  }

  private applyOptimizations() {
    // If animations should be disabled on low-end devices
    if (this.disableOnLowEnd && this.isLowEndDevice) {
      this.disableAnimations();
      return;
    }

    // Apply device-specific optimizations
    switch (this.deviceType) {
      case DeviceType.IOS:
        this.applyIOSOptimizations();
        break;
      case DeviceType.ANDROID:
        this.applyAndroidOptimizations();
        break;
      case DeviceType.MOBILE:
      case DeviceType.TABLET:
        this.applyMobileOptimizations();
        break;
      case DeviceType.DESKTOP:
      default:
        this.applyDesktopOptimizations();
        break;
    }

    // Apply animation class if provided
    if (this.animationClass) {
      this.renderer.addClass(this.el.nativeElement, this.animationClass);
    }
  }

  private disableAnimations() {
    this.renderer.setStyle(this.el.nativeElement, 'transition', 'none');
    this.renderer.setStyle(this.el.nativeElement, 'animation', 'none');
    this.renderer.addClass(this.el.nativeElement, 'no-animation');
  }

  private applyIOSOptimizations() {
    // iOS-specific optimizations
    this.renderer.setStyle(
      this.el.nativeElement,
      '-webkit-transform',
      'translateZ(0)'
    );
    this.renderer.setStyle(this.el.nativeElement, 'transform', 'translateZ(0)');
    this.renderer.setStyle(
      this.el.nativeElement,
      'will-change',
      'transform, opacity'
    );
    this.renderer.setStyle(
      this.el.nativeElement,
      '-webkit-backface-visibility',
      'hidden'
    );
    this.renderer.setStyle(this.el.nativeElement, 'backface-visibility', 'hidden');

    // Reduce animation duration for iOS
    this.adjustAnimationDuration(0.8);
  }

  private applyAndroidOptimizations() {
    // Android-specific optimizations
    this.renderer.setStyle(this.el.nativeElement, 'transform', 'translateZ(0)');
    this.renderer.setStyle(this.el.nativeElement, 'will-change', 'transform');
    this.renderer.setStyle(
      this.el.nativeElement,
      '-webkit-backface-visibility',
      'hidden'
    );

    // Slightly reduce animation duration for Android
    this.adjustAnimationDuration(0.9);
  }

  private applyMobileOptimizations() {
    // General mobile optimizations
    this.renderer.setStyle(this.el.nativeElement, 'transform', 'translateZ(0)');
    this.renderer.setStyle(this.el.nativeElement, 'will-change', 'transform');

    // Reduce animation duration for mobile
    this.adjustAnimationDuration(0.8);
  }

  private applyDesktopOptimizations() {
    // Desktop: Use full animations
    this.adjustAnimationDuration(1);
  }

  private adjustAnimationDuration(multiplier: number) {
    const finalMultiplier = multiplier * this.durationMultiplier;

    // Get current animation duration from computed style
    const computedStyle = window.getComputedStyle(this.el.nativeElement);
    const animationDuration = computedStyle.animationDuration;
    const transitionDuration = computedStyle.transitionDuration;

    // Adjust animation duration
    if (animationDuration && animationDuration !== '0s') {
      const duration = this.parseDuration(animationDuration);
      const newDuration = duration * finalMultiplier;
      this.renderer.setStyle(
        this.el.nativeElement,
        'animation-duration',
        `${newDuration}s`
      );
    }

    // Adjust transition duration
    if (transitionDuration && transitionDuration !== '0s') {
      const duration = this.parseDuration(transitionDuration);
      const newDuration = duration * finalMultiplier;
      this.renderer.setStyle(
        this.el.nativeElement,
        'transition-duration',
        `${newDuration}s`
      );
    }
  }

  private parseDuration(duration: string): number {
    // Parse duration string (e.g., '0.3s', '300ms')
    if (duration.endsWith('ms')) {
      return parseFloat(duration) / 1000;
    }
    if (duration.endsWith('s')) {
      return parseFloat(duration);
    }
    return 0;
  }

  @HostListener('window:resize')
  onResize() {
    // Re-detect device on resize
    this.detectDevice();
    this.applyOptimizations();
  }

  ngOnDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }
}
