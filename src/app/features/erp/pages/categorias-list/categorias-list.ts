import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DataTableComponent } from '../../../../shared/components/data-table/data-table';
import { ModalComponent } from '../../../../shared/components/modal/modal';
import { CategoriasService } from '../../services/categorias.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmService } from '../../../../core/services/confirm.service';
import { Categoria, PageResponse } from '../../../../core/models/api.models';
import { TableColumn, TableAction } from '../../../../shared/models/ui.models';

@Component({
  selector: 'app-categorias-list',
  standalone: true,
  imports: [CommonModule, DataTableComponent, ModalComponent, ReactiveFormsModule],
  templateUrl: './categorias-list.html',
  styleUrl: './categorias-list.scss'
})
export class CategoriasListComponent {
  private categoriasService = inject(CategoriasService);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);
  private fb = inject(FormBuilder);

  loading = signal(false);
  data = signal<PageResponse<Categoria> | null>(null);

  isModalOpen = signal(false);
  isSubmitting = signal(false);
  currentId = signal<number | null>(null);

  form = this.fb.group({
    nombre: ['', Validators.required],
    descripcion: ['']
  });

  columns: TableColumn[] = [
    { key: 'id', label: 'ID' },
    { key: 'nombre', label: 'Categoría' },
    { key: 'descripcion', label: 'Descripción' }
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
    this.categoriasService.getAll(page).subscribe({
      next: (res) => {
        this.data.set(res);
        this.loading.set(false);
      },
      error: () => {
        this.toast.error('Error al cargar categorías');
        this.loading.set(false);
      }
    });
  }

  openModal(item?: Categoria) {
    this.form.reset();
    if (item) {
      this.currentId.set(item.id);
      this.form.patchValue(item);
    } else {
      this.currentId.set(null);
    }
    this.isModalOpen.set(true);
  }

  async handleAction(event: { action: string, row: Categoria }) {
    if (event.action === 'edit') this.openModal(event.row);
    if (event.action === 'delete') {
      const ok = await this.confirm.ask(
        'Eliminar Categoría',
        `¿Borrar "${event.row.nombre}"? Los productos asociados podrían quedar sin categoría.`
      );
      if (ok) {
        this.categoriasService.delete(event.row.id).subscribe({
          next: () => {
            this.toast.success('Categoría eliminada');
            this.loadData();
          },
          error: () => this.toast.error('No se pudo eliminar')
        });
      }
    }
  }

  onSubmit() {
    if (this.form.invalid) {
      this.toast.warning('El nombre es obligatorio');
      return;
    }

    this.isSubmitting.set(true);
    const val = this.form.value as Partial<Categoria>;
    const id = this.currentId();

    const req$ = id
      ? this.categoriasService.update(id, val)
      : this.categoriasService.create(val);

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
