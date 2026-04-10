import { Component, inject, signal } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common'; // <--- Pipes necesarios
import { Router } from '@angular/router';

// Componentes UI
import { DataTableComponent } from '../../../../shared/components/data-table/data-table';
import { ModalComponent } from '../../../../shared/components/modal/modal'; // <--- IMPORTANTE

// Servicios
import { VentasService } from '../../services/ventas.service';
import { ToastService } from '../../../../core/services/toast.service';

// Modelos
import { Venta, PageResponse } from '../../../../core/models/api.models';
import { TableColumn, TableAction } from '../../../../shared/models/ui.models';

@Component({
  selector: 'app-ventas-list',
  standalone: true,
  imports: [
    CommonModule,
    DataTableComponent,
    ModalComponent, // <--- AQUÍ DEBE ESTAR AGREGADO
    DatePipe,       // Para mostrar la fecha en el ticket
    CurrencyPipe    // Para mostrar $ en el ticket
  ],
  templateUrl: './ventas-list.html',
  styleUrl: './ventas-list.scss'
})
export class VentasListComponent {
  private ventasService = inject(VentasService);
  private toast = inject(ToastService);
  private router = inject(Router);

  loading = signal(false);
  ventasData = signal<PageResponse<Venta> | null>(null);

  // Estado para el modal de detalle
  isDetailOpen = signal(false);
  selectedVenta = signal<Venta | null>(null);
  loadingDetail = signal(false);

  columns: TableColumn[] = [
    { key: 'id', label: '#' },
    { key: 'clienteNombre', label: 'Cliente' },
    { key: 'fechaVenta', label: 'Fecha', type: 'date' }, // Usamos fechaVenta
    { key: 'total', label: 'Total', type: 'currency' },
    { key: 'status', label: 'Estado', type: 'badge' },   // Usamos status
    { key: 'fechaVenta', label: 'Fecha', type: 'date' },
  ];
  actions: TableAction[] = [
    { action: 'view', icon: '👁️', label: 'Ver Detalles' }
  ];

  constructor() {
    this.loadData();
  }

  loadData(page: number = 0) {
    this.loading.set(true);
    this.ventasService.getAll(page).subscribe({
      next: (data) => {
        this.ventasData.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('No se pudo cargar el historial de ventas');
      }
    });
  }

  handleAction(event: { action: string, row: Venta }) {
    if (event.action === 'view') {
      this.openDetail(event.row.id);
    }
  }

  openDetail(id: number) {
    this.loadingDetail.set(true);
    this.isDetailOpen.set(true); // Abrir modal

    this.ventasService.getById(id).subscribe({
      next: (venta) => {
        this.selectedVenta.set(venta);
        this.loadingDetail.set(false);
      },
      error: () => {
        this.toast.error('No se pudo cargar el detalle de la venta.');
        this.isDetailOpen.set(false);
        this.loadingDetail.set(false);
      }
    });
  }

  goToNewSale() {
    this.router.navigate(['/ventas/nueva']);
  }
}
