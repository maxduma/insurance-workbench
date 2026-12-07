import { Injectable, signal } from '@angular/core';

export type ToastKind = 'success' | 'error' | 'info';

export interface Toast {
  id: number;
  kind: ToastKind;
  message: string;
}

const AUTO_DISMISS_MS = 5000;
const MAX_TOASTS = 4;

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  private readonly _toasts = signal<Toast[]>([]);
  readonly toasts = this._toasts.asReadonly();

  success(message: string): void {
    this.show('success', message);
  }

  error(message: string): void {
    this.show('error', message);
  }

  info(message: string): void {
    this.show('info', message);
  }

  dismiss(id: number): void {
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
    this._toasts.update((list) => list.filter((t) => t.id !== id));
  }

  private show(kind: ToastKind, message: string): void {
    // Collapse identical messages fired in a burst (e.g. several failed requests).
    if (this._toasts().some((t) => t.kind === kind && t.message === message)) return;
    const toast: Toast = { id: this.nextId++, kind, message };
    this._toasts.update((list) => [...list, toast].slice(-MAX_TOASTS));
    this.timers.set(
      toast.id,
      setTimeout(() => this.dismiss(toast.id), AUTO_DISMISS_MS),
    );
  }
}
