// ==========================================
// KEMHA B2B Ecommerce - Notification Service
// Toast/snackbar notifications with Signals-based state
// ==========================================

import { Injectable, OnDestroy, signal } from '@angular/core';

export type NotificationType = 'success' | 'error' | 'info' | 'warning';

export interface AppNotification {
  id: string;
  type: NotificationType;
  message: string;
  title?: string;
  duration: number;
}

const DEFAULT_DURATION = 5000;

@Injectable({
  providedIn: 'root',
})
export class NotificationService implements OnDestroy {
  private readonly notificationsSignal = signal<AppNotification[]>([]);
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();

  /** Readonly reactive list of active notifications */
  readonly notifications = this.notificationsSignal.asReadonly();

  show(
    type: NotificationType,
    message: string,
    options?: { title?: string; duration?: number }
  ): string {
    const id = crypto.randomUUID();
    const notification: AppNotification = {
      id,
      type,
      message,
      title: options?.title,
      duration: options?.duration ?? DEFAULT_DURATION,
    };

    this.notificationsSignal.update((list) => [...list, notification]);

    if (notification.duration > 0) {
      const timer = setTimeout(() => this.dismiss(id), notification.duration);
      this.timers.set(id, timer);
    }

    return id;
  }

  success(message: string, options?: { title?: string; duration?: number }): string {
    return this.show('success', message, options);
  }

  error(message: string, options?: { title?: string; duration?: number }): string {
    return this.show('error', message, { duration: 8000, ...options });
  }

  info(message: string, options?: { title?: string; duration?: number }): string {
    return this.show('info', message, options);
  }

  warning(message: string, options?: { title?: string; duration?: number }): string {
    return this.show('warning', message, options);
  }

  dismiss(id: string): void {
    const timer = this.timers.get(id);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(id);
    }

    this.notificationsSignal.update((list) =>
      list.filter((n) => n.id !== id)
    );
  }

  clear(): void {
    this.timers.forEach((timer) => clearTimeout(timer));
    this.timers.clear();
    this.notificationsSignal.set([]);
  }

  ngOnDestroy(): void {
    this.clear();
  }
}
