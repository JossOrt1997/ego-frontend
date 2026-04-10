import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
// Borramos ModalComponent de aquí porque este componente dibuja su propio modal
import { ConfirmService } from '../../../core/services/confirm.service';

@Component({
  selector: 'app-global-confirm',
  standalone: true,
  imports: [CommonModule], // <--- LISTA LIMPIA (Solo CommonModule)
  template: `
    @if (confirmService.currentRequest(); as req) {
      <div class="modal-overlay">
        <div class="modal-container">
          <div class="modal-body text-center">
            <div class="icon">⚠️</div>
            <h3>{{ req.title }}</h3>
            <p>{{ req.message }}</p>

            <div class="actions">
              <button class="btn-cancel" (click)="confirmService.answer(false)">Cancelar</button>
              <button class="btn-confirm" (click)="confirmService.answer(true)">Confirmar</button>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .modal-overlay {
      position: fixed; top: 0; left: 0; width: 100%; height: 100%;
      background: rgba(0,0,0,0.5); z-index: 10000;
      display: flex; justify-content: center; align-items: center;
      animation: fadeIn 0.2s;
    }
    .modal-container {
      background: white; padding: 30px; border-radius: 8px; width: 90%; max-width: 400px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.2); text-align: center;
      animation: popIn 0.2s;
    }
    .icon { font-size: 3rem; margin-bottom: 10px; }
    h3 { margin: 0 0 10px; color: #003D6B; }
    p { color: #475569; margin-bottom: 25px; }
    .actions { display: flex; gap: 10px; justify-content: center; }
    button { padding: 10px 20px; border-radius: 6px; border: none; font-weight: 600; cursor: pointer; }
    .btn-cancel { background: #e2e8f0; color: #475569; &:hover { background: #cbd5e1; } }
    .btn-confirm { background: #005A9C; color: white; &:hover { background: #003D6B; } }

    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes popIn { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  `]
})
export class GlobalConfirmComponent {
  confirmService = inject(ConfirmService);
}
