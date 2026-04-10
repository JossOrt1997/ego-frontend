import { Component, input, output, model } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './modal.html',
  styleUrl: './modal.scss'
})
export class ModalComponent {
  // Título de la ventana
  title = input.required<string>();

  // Control bidireccional: el padre puede abrirlo/cerrarlo
  isOpen = model.required<boolean>();

  // Evento opcional al cerrar
  onClose = output<void>();

  close() {
    this.isOpen.set(false);
    this.onClose.emit();
  }

  // Cierra si hacen clic en el fondo oscuro (overlay)
  onOverlayClick(event: MouseEvent) {
    if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
      this.close();
    }
  }
}
