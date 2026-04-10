import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DataTableComponent } from '../../../../shared/components/data-table/data-table';
import { ModalComponent } from '../../../../shared/components/modal/modal';
import { ModulosService } from '../../services/modulos.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { Modulo } from '../../../../core/models/api.models';
import { TableColumn, TableAction } from '../../../../shared/models/ui.models';

@Component({
  selector: 'app-modules-manager',
  standalone: true,
  imports: [CommonModule, DataTableComponent, ModalComponent, ReactiveFormsModule],
  templateUrl: './modules-manager.html',
  styleUrl: './modules-manager.scss'
})
export class ModulesManagerComponent {
  private modulosService = inject(ModulosService);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);
  private fb = inject(FormBuilder);

  // Como la tabla espera PageResponse, envolvemos el array localmente
  // O ajustamos la tabla. Para consistencia, usaremos un objeto compatible.
  modulesData = signal<any>({ content: [], number: 0, totalPages: 1, totalElements: 0, last: true });
  loading = signal(false);

  isModalOpen = signal(false);
  isSubmitting = signal(false);
  currentId = signal<number | null>(null);

  form = this.fb.group({
    nombre: ['', Validators.required],
    descripcion: ['', Validators.required]
  });

  columns: TableColumn[] = [
    { key: 'nombre', label: 'Módulo' },
    { key: 'descripcion', label: 'Descripción Comercial' }
  ];

  actions: TableAction[] = [
    { action: 'edit', icon: '✏️', label: 'Editar' },
    { action: 'delete', icon: '🗑️', label: 'Eliminar' }
  ];

  constructor() {
    this.loadData();
  }

  loadData() {
    this.loading.set(true);

    // CAMBIO AQUÍ: Usamos getAllAdmin()
    this.modulosService.getAllAdmin().subscribe({
      next: (list) => {
        this.modulesData.set({
          content: list,
          number: 0,
          size: list.length,
          totalElements: list.length,
          totalPages: 1,
          last: true
        });
        this.loading.set(false);
      },
      error: () => {
        this.toast.error('Error al cargar catálogo de módulos');
        this.loading.set(false);
      }
    });
  }

  openModal(item?: Modulo) {
    this.form.reset();
    if (item) {
      this.currentId.set(item.id);
      this.form.patchValue(item);
    } else {
      this.currentId.set(null);
    }
    this.isModalOpen.set(true);
  }

  async handleAction(event: { action: string, row: Modulo }) {
    if (event.action === 'edit') this.openModal(event.row);

    if (event.action === 'delete') {
      const ok = await this.confirm.ask(
        'Eliminar Módulo',
        `¿Borrar "${event.row.nombre}"? Desaparecerá de la oferta comercial para todos los clientes.`
      );
      if (ok) {
        this.modulosService.delete(event.row.id).subscribe({
          next: () => {
            this.toast.success('Módulo eliminado');
            this.loadData();
          },
          error: () => this.toast.error('No se pudo eliminar')
        });
      }
    }
  }

  onSubmit() {
    if (this.form.invalid) {
      this.toast.info('Completa los campos');
      return;
    }

    this.isSubmitting.set(true);
    const val = this.form.value as Partial<Modulo>;
    const id = this.currentId();

    const req$ = id
      ? this.modulosService.update(id, val)
      : this.modulosService.create(val);

    req$.subscribe({
      next: () => {
        this.toast.success(id ? 'Actualizado' : 'Creado');
        this.isModalOpen.set(false);
        this.isSubmitting.set(false);
        this.loadData();
      },
      error: () => {
        this.toast.error('Error al guardar');
        this.isSubmitting.set(false);
      }
    });
  }
}
