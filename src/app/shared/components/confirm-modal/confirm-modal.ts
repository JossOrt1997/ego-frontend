import { Component, model, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../modal/modal';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule, ModalComponent],
  template: `
    <app-modal [title]="title" [(isOpen)]="isOpen">
      <div class="confirm-body">
        <div class="icon">⚠️</div>
        <p>{{ message }}</p>
      </div>
      <div class="confirm-actions">
        <button class="btn-cancel" (click)="cancel()">Cancelar</button>
        <button class="btn-confirm" (click)="confirm()">Confirmar</button>
      </div>
    </app-modal>
  `,
  styles: [`
    .confirm-body {
      text-align: center;
      padding: 10px 0 20px;
      .icon { font-size: 3rem; margin-bottom: 10px; }
      p { font-size: 1.1rem; color: #334155; }
    }
    .confirm-actions {
      display: flex;
      justify-content: center;
      gap: 12px;

      button { padding: 10px 24px; border-radius: 6px; font-weight: 600; cursor: pointer; border: none; }
      .btn-cancel { background: #e2e8f0; color: #64748b; &:hover { background: #cbd5e1; } }
      .btn-confirm { background: #005A9C; color: white; &:hover { background: #003D6B; } }
    }
  `]
})
export class ConfirmModalComponent {
  isOpen = model(false);
  title = '';
  message = '';

  // Callbacks para resolver la promesa
  private resolveFn!: (result: boolean) => void;

  open(title: string, message: string): Promise<boolean> {
    this.title = title;
    this.message = message;
    this.isOpen.set(true);

    return new Promise((resolve) => {
      this.resolveFn = resolve;
    });
  }

  confirm() {
    this.isOpen.set(false);
    this.resolveFn(true);
  }

  cancel() {
    this.isOpen.set(false);
    this.resolveFn(false);
  }
}
