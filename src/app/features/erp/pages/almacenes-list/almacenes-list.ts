import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DataTableComponent } from '../../../../shared/components/data-table/data-table';
import { ModalComponent } from '../../../../shared/components/modal/modal';
import { AlmacenesService, Almacen } from '../../services/almacenes.service';
import { ToastService } from '../../../../core/services/toast.service';     // <--- NUEVO
import { ConfirmService } from '../../../../core/services/confirm.service'; // <--- NUEVO
import { PageResponse } from '../../../../core/models/api.models';
import { TableColumn, TableAction } from '../../../../shared/models/ui.models';

@Component({
  selector: 'app-almacenes-list',
  standalone: true,
  imports: [CommonModule, DataTableComponent, ModalComponent, ReactiveFormsModule],
  templateUrl: './almacenes-list.html',
  styleUrl: './almacenes-list.scss'
})
export class AlmacenesListComponent {
  private almacenesService = inject(AlmacenesService);
  private toast = inject(ToastService);     // <--- Inyectar
  private confirm = inject(ConfirmService); // <--- Inyectar
  private fb = inject(FormBuilder);

  // Estados
  loading = signal(false);
  almacenesData = signal<PageResponse<Almacen> | null>(null);

  isModalOpen = signal(false);
  isSubmitting = signal(false);
  currentId = signal<number | null>(null);

  form = this.fb.group({
    nombre: ['', Validators.required],
    direccion: ['']
  });

  columns: TableColumn[] = [
    { key: 'id', label: 'ID' },
    { key: 'nombre', label: 'Nombre del Almacén' },
    { key: 'direccion', label: 'Ubicación' }
  ];

  actions: TableAction[] = [
    { action: 'edit', icon: '✏️', label: 'Editar' },
    { action: 'delete', icon: '🗑️', label: 'Eliminar' }
  ];

  constructor() {
    this.loadData();
  }

  loadData(page: number = 0) {
    this.loading.set(true);
    this.almacenesService.getAll(page).subscribe({
      next: (data) => {
        this.almacenesData.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Error al cargar almacenes');
      }
    });
  }

  openModal(almacen?: Almacen) {
    this.form.reset();
    if (almacen) {
      this.currentId.set(almacen.id);
      this.form.patchValue(almacen);
    } else {
      this.currentId.set(null);
    }
    this.isModalOpen.set(true);
  }

  async handleAction(event: { action: string, row: Almacen }) {
    if (event.action === 'edit') this.openModal(event.row);

    if (event.action === 'delete') {
      const ok = await this.confirm.ask(
        'Eliminar Almacén',
        `¿Estás seguro de borrar "${event.row.nombre}"? Si tiene productos con stock, esto podría causar inconsistencias.`
      );

      if (ok) {
        this.almacenesService.delete(event.row.id).subscribe({
          next: () => {
            this.toast.success('Almacén eliminado correctamente');
            this.loadData();
          },
          error: () => this.toast.error('No se pudo eliminar el almacén.')
        });
      }
    }
  }

  onSubmit() {
    if (this.form.invalid) {
      this.toast.info('El nombre es obligatorio');
      return;
    }

    this.isSubmitting.set(true);
    const data = this.form.value as Partial<Almacen>;
    const id = this.currentId();

    const request$ = id
      ? this.almacenesService.update(id, data)
      : this.almacenesService.create(data);

    request$.subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.isModalOpen.set(false);
        this.loadData();
        this.toast.success(id ? 'Almacén actualizado' : 'Almacén creado');
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.toast.error('Error al guardar el almacén');
      }
    });
  }
}
