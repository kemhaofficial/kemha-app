// ==========================================
// KEMHA - ParallaxComponent
// Scroll-driven parallax layer with rAF-throttled updates
// ==========================================

import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { DeviceService } from '../../core/services/device.service';

@Component({
  selector: 'app-parallax',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app-parallax">
      <div #bgLayer class="app-parallax__bg">
        <ng-content select="[parallax-bg]" />
      </div>
      <div class="app-parallax__content">
        <ng-content />
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      overflow: hidden;
    }

    .app-parallax {
      position: relative;
      width: 100%;
      height: 100%;
    }

    .app-parallax__bg {
      position: absolute;
      inset: -10% 0;
      will-change: transform;
      transform: translate3d(0, 0, 0);
    }

    .app-parallax__content {
      position: relative;
      z-index: 1;
    }
  `,
})
export class ParallaxComponent implements AfterViewInit, OnDestroy {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly deviceService = inject(DeviceService);

  /**
   * Parallax intensity. 0 = static, 0.5 = subtle, 1 = dramatic.
   * Maps scroll progress (-1..1) to a vertical offset in pixels.
   */
  readonly speed = input(0.5);
  /** Max vertical travel of the background layer, in px */
  readonly maxOffset = input(80);

  private readonly bgLayer = viewChild.required<ElementRef<HTMLElement>>('bgLayer');
  private rafId = 0;
  private scrollListener: (() => void) | null = null;

  ngAfterViewInit(): void {
    // Skip entirely for reduced motion or SSR
    if (
      this.deviceService.prefersReducedMotion() ||
      !this.deviceService.isBrowser()
    ) {
      return;
    }

    // Attach scroll listener passively; updates are rAF-throttled
    this.scrollListener = () => {
      if (this.rafId) {
        return;
      }
      this.rafId = requestAnimationFrame(() => {
        this.rafId = 0;
        this.updateParallax();
      });
    };

    window.addEventListener('scroll', this.scrollListener, {
      passive: true,
    });
    window.addEventListener('resize', this.scrollListener, { passive: true });

    this.updateParallax();
  }

  ngOnDestroy(): void {
    if (this.scrollListener) {
      window.removeEventListener('scroll', this.scrollListener);
      window.removeEventListener('resize', this.scrollListener);
    }
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
    }
  }

  private updateParallax(): void {
    const layer = this.bgLayer().nativeElement;

    const rect = this.host.nativeElement.getBoundingClientRect();
    const viewportCenter = window.innerHeight / 2;
    const elementCenter = rect.top + rect.height / 2;

    // -1 (element below viewport) .. 1 (element above viewport)
    const progress = (elementCenter - viewportCenter) / (window.innerHeight / 2 + rect.height / 2);
    const clamped = Math.max(-1, Math.min(1, progress));
    const offset = -clamped * this.speed() * this.maxOffset();

    layer.style.transform = `translate3d(0, ${offset}px, 0)`;
  }
}
