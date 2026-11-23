// ==========================================
// KEMHA - StaggerAnimation Component
// Animates projected children in with a staggered delay
// ==========================================

import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  signal,
} from '@angular/core';
import {
  animate,
  query,
  stagger,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { DeviceService } from '../../core/services/device.service';

@Component({
  selector: 'app-stagger',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-content />
  `,
  host: {
    '[style.display]': "'block'",
    '[@appStagger]': 'reducedMotion() ? null : animParams()',
  },
  animations: [
    trigger('appStagger', [
      transition(':enter', [
        query(
          ':enter',
          [
            style({ opacity: 0, transform: 'translateY(24px)' }),
            stagger('{{ staggerMs }}ms', [
              animate('{{ durationMs }}ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
            ]),
          ],
          { optional: true }
        ),
      ]),
    ]),
  ],
})
export class StaggerComponent {
  private readonly deviceService = inject(DeviceService);

  private readonly reducedMotion = signal(this.deviceService.prefersReducedMotion());

  /** Delay between each child animation, in ms */
  readonly staggerMs = input(60);
  /** Duration of each child's animation, in ms */
  readonly durationMs = input(350);

  /** Bound to the animation trigger params */
  protected readonly animParams = () => ({
    value: '',
    params: {
      staggerMs: this.staggerMs(),
      durationMs: this.durationMs(),
    },
  });
}
