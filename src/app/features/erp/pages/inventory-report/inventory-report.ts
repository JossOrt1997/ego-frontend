import { Component, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { DataTableComponent } from '../../../../shared/components/data-table/data-table';
import { InventarioService } from '../../services/inventario.service';
import { ToastService } from '../../../../core/services/toast.service';
import { Inventario, PageResponse } from '../../../../core/models/api.models';
import { TableColumn } from '../../../../shared/models/ui.models';

@Component({
  selector: 'app-inventory-report',
  standalone: true,
  imports: [CommonModule, DataTableComponent], // No necesitamos Modal aquí
  templateUrl: './inventory-report.html',
  styleUrl: './inventory-report.scss'
})
export class InventoryReportComponent {
  private inventarioService = inject(InventarioService);
  private toast = inject(ToastService);

  loading = signal(false);
  data = signal<PageResponse<Inventario> | null>(null);

  columns: TableColumn[] = [
    { key: 'productoSku', label: 'SKU' },
    { key: 'productoNombre', label: 'Producto' },
    { key: 'almacenNombre', label: 'Ubicación / Almacén' },
    { key: 'cantidad', label: 'Existencia Actual' },
    { key: 'updatedAt', label: 'Último Movimiento', type: 'date' }
  ];

  constructor() {
    this.loadData();
  }

  loadData(page: number = 0) {
    this.loading.set(true);
    this.inventarioService.getAll(page).subscribe({
      next: (res) => {
        this.data.set(res);
        this.loading.set(false);
      },
      error: () => {
        this.toast.error('Error al cargar el reporte de inventario');
        this.loading.set(false);
      }
    });
  }

  // No hay handleAction porque es solo reporte
  exportReport() {
    this.toast.info('Descarga de Excel/PDF (Próximamente)');
  }
}
