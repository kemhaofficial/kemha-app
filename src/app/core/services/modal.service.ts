// ==========================================
// KEMHA B2B Ecommerce - Modal Service
// Centralized modal management with Signals-based state
// ==========================================

import { Injectable, signal } from '@angular/core';
import { Observable, Subject } from 'rxjs';

export interface ModalConfig<T = unknown> {
  /** Unique id — generated automatically if omitted */
  id?: string;
  /** Optional title shown in the modal header */
  title?: string;
  /** Data passed to the modal component */
  data?: T;
  /** Whether the modal can be dismissed via backdrop/Escape */
  dismissible?: boolean;
  /** Optional CSS class applied to the modal panel */
  panelClass?: string;
}

export interface ModalInstance {
  id: string;
  config: ModalConfig;
  /** Emits the modal's result, then completes, when it closes */
  result$: Observable<unknown>;
  close: (result?: unknown) => void;
}

@Injectable({
  providedIn: 'root',
})
export class ModalService {
  private readonly modalsSignal = signal<ModalInstance[]>([]);
  private readonly resultSubjects = new Map<string, Subject<unknown>>();
  private counter = 0;

  /** Readonly reactive stack of open modals */
  readonly modals = this.modalsSignal.asReadonly();

  get activeModal(): ModalInstance | null {
    const stack = this.modalsSignal();
    return stack.length > 0 ? stack[stack.length - 1] : null;
  }

  /**
   * Open a modal. Returns a handle that can close it programmatically.
   * The component rendered inside is resolved by the modal outlet
   * (to be built in Step 3.x shared components).
   */
  open<T = unknown>(config: ModalConfig<T> = {}): ModalInstance {
    const id = config.id ?? `modal-${++this.counter}`;
    const resultSubject = new Subject<unknown>();
    this.resultSubjects.set(id, resultSubject);

    const instance: ModalInstance = {
      id,
      config,
      result$: resultSubject.asObservable(),
      close: (result?: unknown) => this.close(id, result),
    };

    this.modalsSignal.update((stack) => [...stack, instance]);
    return instance;
  }

  /**
   * Open a modal and return an Observable of its result.
   * The observable emits once with the result, then completes.
   */
  openAndWait<T = unknown>(config: ModalConfig<T> = {}): Observable<unknown> {
    return this.open<T>(config).result$;
  }

  close(id: string, result?: unknown): void {
    const modal = this.modalsSignal().find((m) => m.id === id);
    if (!modal) {
      return;
    }

    const subject = this.resultSubjects.get(id);
    subject?.next(result);
    subject?.complete();
    this.resultSubjects.delete(id);
    this.modalsSignal.update((stack) => stack.filter((m) => m.id !== id));
  }

  closeAll(): void {
    [...this.modalsSignal()].forEach((m) => this.close(m.id));
  }

  /** Dismiss the topmost modal if it is dismissible */
  dismissActive(): void {
    const active = this.activeModal;
    if (active && active.config.dismissible !== false) {
      this.close(active.id);
    }
  }
}
