// ==========================================
// KEMHA - Scale Animation Component
// Scales content into view (pop / grow effects)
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

export type ScaleVariant = 'in' | 'up' | 'bounce';

@Component({
  selector: 'app-scale',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-content />
  `,
  host: {
    '[class.animated]': 'visible()',
    '[class.scale-in]': "visible() && variant() === 'in'",
    '[class.scale-up]': "visible() && variant() === 'up'",
    '[class.bounce-in]': "visible() && variant() === 'bounce'",
    '[style.opacity]': 'visible() ? null : 0',
    '[style.display]': "'block'",
  },
})
export class ScaleComponent implements AfterViewInit {
  private readonly deviceService = inject(DeviceService);

  readonly variant = input<ScaleVariant>('in');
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
