import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataTableComponent } from '../../../../shared/components/data-table/data-table';
import { ModalComponent } from '../../../../shared/components/modal/modal';
import { ToastService } from '../../../../core/services/toast.service'; // <--- NUEVO
import { Empresa, PageResponse } from '../../../../core/models/api.models';
import { TableColumn } from '../../../../shared/models/ui.models';
import {EmpresasService} from '../../services/empresas.services';

@Component({
  selector: 'app-companies-manager',
  standalone: true,
  imports: [CommonModule, FormsModule, DataTableComponent, ModalComponent],
  templateUrl: './companies-manager.html',
  styleUrl: './companies-manager.scss'
})
export class CompaniesManagerComponent {
  private empresasService = inject(EmpresasService);
  private toast = inject(ToastService); // <--- Inyectar

  companiesData = signal<PageResponse<Empresa> | null>(null);
  loading = signal(false);

  isModalOpen = signal(false);
  editingCompany = signal<Empresa | null>(null);

  tiposEmpresa = ['RESTAURANTE', 'FARMACIA', 'ALMACEN', 'GENERICO'];

  columns: TableColumn[] = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Razón Social' },
    { key: 'planType', label: 'Plan', type: 'badge' },
    { key: 'tipoEmpresa', label: 'Giro', type: 'text' },
    { key: 'status', label: 'Estatus', type: 'badge' }
  ];

  constructor() {
    this.loadData();
  }

  loadData(page: number = 0) {
    this.loading.set(true);
    this.empresasService.getAll(page).subscribe({
      next: (data) => {
        this.companiesData.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Error al cargar empresas');
      }
    });
  }

  openEdit(company: Empresa) {
    this.editingCompany.set({ ...company });
    this.isModalOpen.set(true);
  }

  handleAction(event: { action: string, row: Empresa }) {
    if (event.action === 'edit') this.openEdit(event.row);
  }

  saveChanges() {
    const empresa = this.editingCompany();
    if (!empresa) return;

    this.empresasService.update(empresa.id, {
      status: empresa.status,
      planType: empresa.planType,
      tipoEmpresa: empresa.tipoEmpresa
    }).subscribe({
      next: () => {
        this.toast.success(`Empresa "${empresa.name}" actualizada.`); // <--- TOAST
        this.isModalOpen.set(false);
        this.loadData();
      },
      error: () => this.toast.error('Error al actualizar la empresa.')
    });
  }
}
