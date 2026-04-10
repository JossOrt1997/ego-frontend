import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

// Componentes UI
import { DataTableComponent } from '../../../../shared/components/data-table/data-table';
import { ModalComponent } from '../../../../shared/components/modal/modal';

// Servicios
import { ClientesService } from '../../services/clientes.service';
import { ToastService } from '../../../../core/services/toast.service';     // <--- NUEVO
import { ConfirmService } from '../../../../core/services/confirm.service'; // <--- NUEVO

// Modelos
import { Cliente, PageResponse } from '../../../../core/models/api.models';
import { TableColumn } from '../../../../shared/models/ui.models';

@Component({
  selector: 'app-clientes-list',
  standalone: true,
  imports: [
    CommonModule,
    DataTableComponent,
    ModalComponent,
    ReactiveFormsModule
  ],
  templateUrl: './clientes-list.html',
  styleUrl: './clientes-list.scss'
})
export class ClientesListComponent {
  private clientesService = inject(ClientesService);
  private toast = inject(ToastService);     // <--- Inyectar Toast
  private confirm = inject(ConfirmService); // <--- Inyectar Confirm
  private fb = inject(FormBuilder);

  // --- Estados (Signals) ---
  loading = signal(false);
  clientesData = signal<PageResponse<Cliente> | null>(null);

  // Estado Modal
  isModalOpen = signal(false);
  isSubmitting = signal(false);
  currentId = signal<number | null>(null); // null = Crear, number = Editar

  // --- Formulario Reactivo ---
  clienteForm = this.fb.group({
    nombre: ['', Validators.required],
    apellido: ['', Validators.required],
    nombreComercial: ['', Validators.required],
    rfc: ['', [Validators.required, Validators.maxLength(13)]],
    emailContacto: ['', [Validators.email]],
    telefonoContacto: [''],
    status: ['ACTIVO']
  });

  // --- Configuración Tabla ---
  columns: TableColumn[] = [
    { key: 'nombreComercial', label: 'Empresa / Nombre' },
    { key: 'rfc', label: 'RFC' },
    { key: 'emailContacto', label: 'Email' },
    { key: 'status', label: 'Estatus', type: 'badge' }
  ];

  constructor() {
    this.loadData();
  }

  // Cargar lista paginada
  loadData(page: number = 0) {
    this.loading.set(true);
    this.clientesService.getAll(page).subscribe({
      next: (data) => {
        this.clientesData.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.toast.error('Error al cargar la lista de clientes');
        this.loading.set(false);
      }
    });
  }

  // Abrir Modal (Crear o Editar)
  openModal(cliente?: Cliente) {
    this.clienteForm.reset({ status: 'ACTIVO' });

    if (cliente) {
      this.currentId.set(cliente.id);
      this.clienteForm.patchValue(cliente);
    } else {
      this.currentId.set(null);
    }

    this.isModalOpen.set(true);
  }

  // Manejar acciones de la tabla
  async handleAction(event: { action: string, row: Cliente }) {
    if (event.action === 'edit') {
      this.openModal(event.row);
    }

    if (event.action === 'delete') {
      // 👇 REEMPLAZO DE confirm() NATIVO
      const acepto = await this.confirm.ask(
        'Eliminar Cliente',
        `¿Estás seguro de que deseas eliminar a "${event.row.nombreComercial}"? Esta acción no se puede deshacer.`
      );

      if (acepto) {
        this.deleteCliente(event.row.id);
      }
    }
  }

  deleteCliente(id: number) {
    this.loading.set(true);
    this.clientesService.delete(id).subscribe({
      next: () => {
        this.toast.success('Cliente eliminado correctamente'); // 👇 TOAST VERDE
        this.loadData();
      },
      error: (err) => {
        console.error(err);
        this.loading.set(false);
        this.toast.error('No se pudo eliminar. El cliente podría tener ventas asociadas.'); // 👇 TOAST ROJO
      }
    });
  }

  // Guardar (Crear o Editar)
  onSubmit() {
    if (this.clienteForm.invalid) {
      this.toast.info('Por favor completa los campos requeridos');
      return;
    }

    this.isSubmitting.set(true);
    const clienteData = this.clienteForm.value as Partial<Cliente>;
    const id = this.currentId();

    const request$ = id
      ? this.clientesService.update(id, clienteData)
      : this.clientesService.create(clienteData);

    request$.subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        this.isModalOpen.set(false);
        this.loadData();

        // 👇 MENSAJE DE ÉXITO
        const accion = id ? 'actualizado' : 'registrado';
        this.toast.success(`Cliente ${res.nombreComercial} ${accion} con éxito.`);
      },
      error: (err) => {
        this.isSubmitting.set(false);

        // Manejo de errores de validación (400)
        if (err.status === 400 && err.error?.details) {
          err.error.details.forEach((detail: any) => {
            const control = this.clienteForm.get(detail.field);
            if (control) control.setErrors({ serverError: detail.message });
          });
          this.toast.error('Hay errores en el formulario. Verifica los campos rojos.');
        } else {
          this.toast.error('Ocurrió un error al guardar. Intenta nuevamente.');
        }
      }
    });
  }
}
