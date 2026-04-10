import { Component, input, output } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { TableColumn, TableAction } from '../../models/ui.models';
import { PageResponse } from '../../../core/models/api.models';

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule, DatePipe, CurrencyPipe],
  templateUrl: './data-table.html', // <--- Nombre plano
  styleUrl: './data-table.scss'     // <--- Nombre plano
})
export class DataTableComponent {
  // --- INPUTS (Lo que recibe la tabla) ---
  title = input('');
  columns = input.required<TableColumn[]>();

  // Datos paginados que vienen del backend
  data = input<PageResponse<any> | null>(null);

  // Estado de carga
  isLoading = input(false);

  // Acciones disponibles por fila (Editar, Borrar)
  actions = input<TableAction[]>([
    { action: 'edit', icon: '✏️', label: 'Editar' },
    { action: 'delete', icon: '🗑️', label: 'Eliminar' }
  ]);

  // --- OUTPUTS (Lo que la tabla devuelve al padre) ---
  onPageChange = output<number>();
  onAction = output<{ action: string, row: any }>();

  // Helpers para la vista
  get rows() {
    return this.data()?.content || [];
  }

  get currentPage() {
    return this.data()?.number || 0;
  }

  get totalPages() {
    return this.data()?.totalPages || 0;
  }

  // Métodos disparadores
  handleAction(action: string, row: any) {
    this.onAction.emit({ action, row });
  }

  changePage(page: number) {
    if (page >= 0 && page < this.totalPages) {
      this.onPageChange.emit(page);
    }
  }

  // Helper para acceder a propiedades anidadas (ej. 'cliente.nombre')
  getProperty(obj: any, path: string): any {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj);
  }

  // Helper para convertir valores a clases CSS válidas
  getBadgeClass(value: any): string {
    if (value === true) return 'ACTIVE';
    if (value === false) return 'INACTIVE';
    if (!value) return '';
    // Reemplaza espacios por guiones para que sea una clase válida
    return String(value).toUpperCase().replace(/\s+/g, '-');
  }

  parseDate(value: any): any {
    if (!value) return null;

    // Si es un número (Timestamp en segundos), multiplicar por 1000
    if (typeof value === 'number') {
      return value * 1000;
    }

    // Si ya es string (ISO) o fecha, devolverlo tal cual
    return value;
  }
}
