// ==========================================
// KEMHA - SlideIn Animation Component
// Slides content in from a chosen edge on view
// ==========================================

import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  signal,
} from '@angular/core';
import { DeviceService } from '../../core/services/device.service';

export type SlideDirection = 'left' | 'right' | 'up' | 'down';

@Component({
  selector: 'app-slide-in',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-content />
  `,
  host: {
    '[class.animated]': 'visible()',
    '[class.slide-left]': "visible() && direction() === 'left'",
    '[class.slide-right]': "visible() && direction() === 'right'",
    '[class.slide-up]': "visible() && direction() === 'up'",
    '[class.slide-down]': "visible() && direction() === 'down'",
    '[style.opacity]': 'visible() ? null : 0',
    '[style.display]': "'block'",
  },
})
export class SlideInComponent implements AfterViewInit {
  private readonly deviceService = inject(DeviceService);

  readonly direction = input<SlideDirection>('left');
  readonly delay = input(0);

  protected readonly visible = signal(false);

  ngAfterViewInit(): void {
    if (
      this.deviceService.prefersReducedMotion() ||
      !this.deviceService.isBrowser()
    ) {
      this.visible.set(true);
      return;
    }

    requestAnimationFrame(() => {
      setTimeout(() => this.visible.set(true), this.delay());
    });
  }
}
