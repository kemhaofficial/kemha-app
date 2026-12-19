// ==========================================
// KEMHA - FadeIn Animation Component
// Fades content in on view with configurable direction & delay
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

export type FadeDirection = 'none' | 'up' | 'down' | 'left' | 'right';

@Component({
  selector: 'app-fade-in',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-content />
  `,
  host: {
    '[class.animated]': 'visible()',
    '[class.fade-in]': "visible() && direction() === 'none'",
    '[class.fade-in-up]': "visible() && direction() === 'up'",
    '[class.fade-in-down]': "visible() && direction() === 'down'",
    '[class.fade-in-left]': "visible() && direction() === 'left'",
    '[class.fade-in-right]': "visible() && direction() === 'right'",
    '[style.opacity]': 'visible() ? null : 0',
    '[style.display]': "'block'",
  },
})
export class FadeInComponent implements AfterViewInit {
  private readonly deviceService = inject(DeviceService);

  readonly direction = input<FadeDirection>('up');
  /** Delay before the animation starts, in ms */
  readonly delay = input(0);

  protected readonly visible = signal(false);

  ngAfterViewInit(): void {
    // Respect the OS-level reduced motion preference
    if (
      this.deviceService.prefersReducedMotion() ||
      !this.deviceService.isBrowser()
    ) {
      this.visible.set(true);
      return;
    }

    // Trigger next frame so the initial (hidden) state paints first
    requestAnimationFrame(() => {
      setTimeout(() => this.visible.set(true), this.delay());
    });
  }
}
