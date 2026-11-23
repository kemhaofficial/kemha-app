// ==========================================
// KEMHA - AppToastContainer Component
// Renders active notifications from NotificationService
// ==========================================

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NotificationService } from '../../../core/services/notification.service';
import { AppToastComponent } from './toast.component';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [AppToastComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app-toast-container" aria-live="polite">
      @for (notification of notificationService.notifications(); track notification.id) {
        <app-toast
          [type]="notification.type"
          [title]="notification.title"
          [message]="notification.message"
          (dismissed)="notificationService.dismiss(notification.id)"
        />
      }
    </div>
  `,
  styles: `
    .app-toast-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 2000;
      display: flex;
      flex-direction: column;
      gap: 10px;
      pointer-events: none;
    }

    .app-toast-container app-toast {
      pointer-events: auto;
    }
  `,
})
export class AppToastContainerComponent {
  protected readonly notificationService = inject(NotificationService);
}
