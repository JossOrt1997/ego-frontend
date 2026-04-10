import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

// UI Components
import { DataTableComponent } from '../../../../shared/components/data-table/data-table';
import { ModalComponent } from '../../../../shared/components/modal/modal';

// Services
import { ProductosService, AjusteStockRequest } from '../../services/productos.service';
import { AlmacenesService, Almacen } from '../../services/almacenes.service';
import { ToastService } from '../../../../core/services/toast.service';     // <--- NUEVO
import { ConfirmService } from '../../../../core/services/confirm.service'; // <--- NUEVO

// Models
import { Producto, Categoria, PageResponse } from '../../../../core/models/api.models';
import { TableColumn, TableAction } from '../../../../shared/models/ui.models';

@Component({
  selector: 'app-productos-list',
  standalone: true,
  imports: [CommonModule, DataTableComponent, ModalComponent, ReactiveFormsModule],
  templateUrl: './productos-list.html',
  styleUrl: './productos-list.scss'
})
export class ProductosListComponent {
  private productosService = inject(ProductosService);
  private almacenesService = inject(AlmacenesService);
  private toast = inject(ToastService);     // <--- Inyectar
  private confirm = inject(ConfirmService); // <--- Inyectar
  private fb = inject(FormBuilder);

  // --- Estados (Signals) ---
  loading = signal(false);
  productosData = signal<PageResponse<Producto> | null>(null);
  categorias = signal<Categoria[]>([]);
  almacenes = signal<Almacen[]>([]);

  isModalOpen = signal(false);
  isStockModalOpen = signal(false);
  isSubmitting = signal(false);

  currentId = signal<number | null>(null);
  selectedProduct = signal<Producto | null>(null);

  // Forms
  productoForm = this.fb.group({
    sku: ['', Validators.required],
    nombre: ['', Validators.required],
    descripcion: [''],
    precioVenta: [0, [Validators.required, Validators.min(0)]],
    precioCompra: [0, [Validators.required, Validators.min(0)]],
    categoriaId: [null as number | null, Validators.required]
  });

  stockForm = this.fb.group({
    almacenId: [null as number | null, Validators.required],
    cantidad: [0, [Validators.required, Validators.min(1)]]
  });

  columns: TableColumn[] = [
    { key: 'sku', label: 'SKU' },
    { key: 'nombre', label: 'Producto' },
    { key: 'precioVenta', label: 'P. Venta', type: 'currency' },
    { key: 'precioCompra', label: 'P. Compra', type: 'currency' }
  ];

  actions: TableAction[] = [
    { action: 'edit', icon: '✏️', label: 'Editar' },
    { action: 'stock', icon: '📦', label: 'Entrada de Inventario' },
    { action: 'delete', icon: '🗑️', label: 'Eliminar' }
  ];

  constructor() {
    this.loadData();
    this.loadCategorias();
    this.loadAlmacenes();
  }

  loadData(page: number = 0) {
    this.loading.set(true);
    this.productosService.getAll(page).subscribe({
      next: (data) => {
        this.productosData.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('No se pudieron cargar los productos');
      }
    });
  }

  loadCategorias() {
    this.productosService.getCategorias().subscribe(cats => this.categorias.set(cats));
  }

  loadAlmacenes() {
    this.almacenesService.getAll().subscribe(res => {
      // Ajuste si getAll devuelve PageResponse, usamos content, si es array directo lo usamos directo
      const list = Array.isArray(res) ? res : (res.content || []);
      this.almacenes.set(list);
      if (list.length > 0) {
        this.stockForm.patchValue({ almacenId: list[0].id });
      }
    });
  }

  async handleAction(event: { action: string, row: Producto }) {
    if (event.action === 'edit') this.openModal(event.row);
    if (event.action === 'stock') this.openStockModal(event.row);

    if (event.action === 'delete') {
      // 👇 Confirmación Bonita
      const ok = await this.confirm.ask(
        'Eliminar Producto',
        `¿Estás seguro de borrar "${event.row.nombre}"? Si tiene historial de ventas o stock, podría fallar.`
      );

      if (ok) {
        this.productosService.delete(event.row.id).subscribe({
          next: () => {
            this.toast.success('Producto eliminado');
            this.loadData();
          },
          error: () => this.toast.error('No se puede eliminar este producto (Integridad de datos).')
        });
      }
    }
  }

  // --- Modal Producto ---
  openModal(producto?: Producto) {
    this.productoForm.reset();
    if (producto) {
      this.currentId.set(producto.id);
      this.productoForm.patchValue(producto);
    } else {
      this.currentId.set(null);
      this.productoForm.patchValue({ precioVenta: 0, precioCompra: 0 });
    }
    this.isModalOpen.set(true);
  }

  onSubmit() {
    if (this.productoForm.invalid) {
      this.toast.info('Completa todos los campos obligatorios');
      return;
    }

    this.isSubmitting.set(true);
    const data = this.productoForm.value as Partial<Producto>;
    const id = this.currentId();

    const request$ = id
      ? this.productosService.update(id, data)
      : this.productosService.create(data);

    request$.subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.isModalOpen.set(false);
        this.loadData();
        this.toast.success(id ? 'Producto actualizado' : 'Producto creado correctamente');
      },
      error: (err) => {
        this.isSubmitting.set(false);
        if (err.status === 400 && err.error?.details) {
          err.error.details.forEach((detail: any) => {
            const control = this.productoForm.get(detail.field);
            if (control) control.setErrors({ serverError: detail.message });
          });
          this.toast.error('Revisa los errores en el formulario');
        } else {
          this.toast.error('Error al guardar el producto');
        }
      }
    });
  }

  // --- Modal Stock ---
  openStockModal(producto: Producto) {
    this.selectedProduct.set(producto);
    this.stockForm.patchValue({ cantidad: 10 });
    this.isStockModalOpen.set(true);
  }

  submitStock() {
    if (this.stockForm.invalid || !this.selectedProduct()) return;

    this.isSubmitting.set(true);
    const formVal = this.stockForm.value;

    const payload: AjusteStockRequest = {
      productoId: this.selectedProduct()!.id,
      almacenId: Number(formVal.almacenId),
      cantidad: Number(formVal.cantidad),
      tipoMovimiento: 'AJUSTE_MANUAL'
    };

    this.productosService.adjustStock(payload).subscribe({
      next: () => {
        this.toast.success(`Inventario actualizado: +${payload.cantidad} unidades`);
        this.isSubmitting.set(false);
        this.isStockModalOpen.set(false);
      },
      error: (err) => {
        console.error(err);
        this.isSubmitting.set(false);
        this.toast.error('Error al ajustar inventario');
      }
    });
  }
}
