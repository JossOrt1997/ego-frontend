import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  message: string;
  // 👇 1. Agregamos 'warning' al tipo
  type: 'success' | 'error' | 'info' | 'warning';
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  toasts = signal<Toast[]>([]);
  private counter = 0;

  show(message: string, type: 'success' | 'error' | 'info' | 'warning') {
    const id = this.counter++;
    const newToast: Toast = { id, message, type };

    this.toasts.update(current => [...current, newToast]);
    setTimeout(() => this.remove(id), 3000);
  }

  success(msg: string) { this.show(msg, 'success'); }
  error(msg: string) { this.show(msg, 'error'); }
  info(msg: string) { this.show(msg, 'info'); }

  // 👇 2. Agregamos el método faltante
  warning(msg: string) { this.show(msg, 'warning'); }

  remove(id: number) {
    this.toasts.update(current => current.filter(t => t.id !== id));
  }
}
