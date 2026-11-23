// ==========================================
// KEMHA B2B Ecommerce - Device Service
// Device detection & optimization helpers
// ==========================================

import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DeviceDetectorService } from 'ngx-device-detector';

@Injectable({
  providedIn: 'root',
})
export class DeviceService {
  private readonly detector = inject(DeviceDetectorService);
  private readonly platformId = inject(PLATFORM_ID);

  /** Reactive device flags (captured once — device doesn't change mid-session) */
  readonly isMobile = signal(this.detector.isMobile());
  readonly isTablet = signal(this.detector.isTablet());
  readonly isDesktop = signal(this.detector.isDesktop());

  /** Browser / OS / device info strings */
  readonly browser = signal(this.detector.browser);
  readonly browserVersion = signal(this.detector.browser_version);
  readonly os = signal(this.detector.os);
  readonly osVersion = signal(this.detector.os_version);
  readonly device = signal(this.detector.device);
  readonly userAgent = signal(this.detector.userAgent);

  /** True when running in a real browser (false during SSR) */
  readonly isBrowser = signal(isPlatformBrowser(this.platformId));

  /**
   * Check if the device likely benefits from reduced animations.
   * Conservative heuristic: mobile devices + low-power browsers.
   */
  prefersReducedMotion(): boolean {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /**
   * Recommended max concurrent image loads / carousel items
   * based on device capability.
   */
  get recommendedBatchSize(): number {
    if (this.isMobile()) {
      return 6;
    }
    if (this.isTablet()) {
      return 12;
    }
    return 24;
  }
}
