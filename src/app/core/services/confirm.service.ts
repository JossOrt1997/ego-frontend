import { Injectable, signal } from '@angular/core';

export interface ConfirmData {
  title: string;
  message: string;
  resolve: (val: boolean) => void;
}

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  // Signal que contiene los datos del modal actual (o null si cerrado)
  currentRequest = signal<ConfirmData | null>(null);

  ask(title: string, message: string): Promise<boolean> {
    return new Promise((resolve) => {
      this.currentRequest.set({ title, message, resolve });
    });
  }

  answer(val: boolean) {
    const req = this.currentRequest();
    if (req) {
      req.resolve(val);
      this.currentRequest.set(null); // Cerrar modal
    }
  }
}
