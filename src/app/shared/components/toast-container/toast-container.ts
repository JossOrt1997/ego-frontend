import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-wrapper">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast" [class]="toast.type" (click)="toastService.remove(toast.id)">
          <div class="icon">
            @if (toast.type === 'success') { ✅ }
            @if (toast.type === 'error') { ❌ }
            @if (toast.type === 'info') { ℹ️ }
            @if (toast.type === 'warning') { ⚠️ }
          </div>
          <div class="message">{{ toast.message }}</div>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-wrapper {
      position: fixed; top: 20px; right: 20px; z-index: 9999;
      display: flex; flex-direction: column; gap: 10px;
    }

    .toast {
      min-width: 280px; padding: 16px; border-radius: 8px;
      background: white; box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      display: flex; align-items: center; gap: 12px;
      animation: slideIn 0.3s ease-out; cursor: pointer;
      border-left: 5px solid #ccc;

      &.success { border-left-color: #22c55e; }
      &.error { border-left-color: #ef4444; }
      &.info { border-left-color: #005A9C; }
      /* 👇 Agregamos el color amarillo/naranja */
      &.warning { border-left-color: #f59e0b; }

      .message { font-size: 0.9rem; color: #334155; font-weight: 500; }
    }

    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
  `]
})
export class ToastContainerComponent {
  toastService = inject(ToastService);
}
