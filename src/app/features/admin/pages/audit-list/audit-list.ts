import { Component, inject, signal } from '@angular/core';
import { CommonModule, DatePipe, JsonPipe } from '@angular/common'; // Importar JsonPipe
import { DataTableComponent } from '../../../../shared/components/data-table/data-table';
import { ModalComponent } from '../../../../shared/components/modal/modal';
import { AuditService } from '../../services/audit.service';
import { ToastService } from '../../../../core/services/toast.service';
import { AuditLog, PageResponse } from '../../../../core/models/api.models';
import { TableColumn, TableAction } from '../../../../shared/models/ui.models';

@Component({
  selector: 'app-audit-list',
  standalone: true,
  imports: [CommonModule, DataTableComponent, ModalComponent, JsonPipe],
  templateUrl: './audit-list.html',
  styleUrl: './audit-list.scss'
})
export class AuditListComponent {
  private auditService = inject(AuditService);
  private toast = inject(ToastService);

  loading = signal(false);
  logsData = signal<PageResponse<AuditLog> | null>(null);

  // Modal de Detalles
  isDetailOpen = signal(false);
  selectedLog = signal<AuditLog | null>(null);

  columns: TableColumn[] = [
    { key: 'timestamp', label: 'Fecha/Hora', type: 'date' },
    { key: 'usuarioEmail', label: 'Usuario' },
    { key: 'modulo', label: 'Módulo' },
    { key: 'accion', label: 'Acción' },
    { key: 'resultado', label: 'Estado', type: 'badge' } // SUCCESS/FAILURE se pintará solo
  ];

  actions: TableAction[] = [
    { action: 'view', icon: '🔍', label: 'Ver Detalles Técnicos' }
  ];

  constructor() {
    this.loadData();
  }

  loadData(page: number = 0) {
    this.loading.set(true);
    this.auditService.getAll(page).subscribe({
      next: (data) => {
        this.logsData.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.toast.error('No se pudo cargar el registro de auditoría');
        this.loading.set(false);
      }
    });
  }

  handleAction(event: { action: string, row: AuditLog }) {
    if (event.action === 'view') {
      this.selectedLog.set(event.row);
      this.isDetailOpen.set(true);
    }
  }
}
