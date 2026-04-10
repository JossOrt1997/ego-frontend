import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

// Servicios
import { ProductosService } from '../../../erp/services/productos.service';
import { ClientesService } from '../../../crm/services/clientes.service';
import { VentasService } from '../../services/ventas.service';
import { AlmacenesService, Almacen } from '../../../erp/services/almacenes.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmService } from '../../../../core/services/confirm.service';

// Modelos
import { Producto, Cliente, CartItem, CrearVentaRequest } from '../../../../core/models/api.models';

@Component({
  selector: 'app-ventas-create',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, FormsModule],
  templateUrl: './ventas-create.html',
  styleUrl: './ventas-create.scss'
})
export class VentasCreateComponent {
  // Inyecciones
  private productosService = inject(ProductosService);
  private clientesService = inject(ClientesService);
  private ventasService = inject(VentasService);
  private almacenesService = inject(AlmacenesService);
  private router = inject(Router);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);

  today = new Date();

  // --- Signals de Datos ---
  productsList = signal<Producto[]>([]);
  clientsList = signal<Cliente[]>([]);
  almacenes = signal<Almacen[]>([]);

  // --- Signals de Estado del POS ---
  cart = signal<CartItem[]>([]);
  selectedClientId = signal<number | null>(null);
  selectedAlmacenId = signal<number | null>(null); // Vital para el inventario

  loading = signal(false);

  // --- Computados (Cálculos en tiempo real) ---
  totalVenta = computed(() => {
    return this.cart().reduce((acc, item) => acc + item.subtotal, 0);
  });

  totalItems = computed(() => {
    return this.cart().reduce((acc, item) => acc + item.cantidad, 0);
  });

  constructor() {
    this.loadInitialData();
  }

  loadInitialData() {
    // 1. Cargar Productos
    this.productosService.getAll(0, 50).subscribe(res => {
      this.productsList.set(res.content);
    });

    // 2. Cargar Clientes
    this.clientesService.getAll(0, 100).subscribe(res => {
      this.clientsList.set(res.content);
      // No seleccionamos ninguno por defecto para permitir "Público General"
    });

    // 3. Cargar Almacenes (Tiendas)
    this.almacenesService.getAll().subscribe(res => {
      // Manejo robusto: si viene paginado o como array
      const list = Array.isArray(res) ? res : (res.content || []);
      this.almacenes.set(list);

      // UX: Si solo hay una tienda, la seleccionamos automáticamente
      if (list.length === 1) {
        this.selectedAlmacenId.set(list[0].id);
      }
    });
  }

  // --- Búsqueda ---
  onSearchProduct(event: Event) {
    const term = (event.target as HTMLInputElement).value;
    this.productosService.getAll(0, 50, term).subscribe(res => {
      this.productsList.set(res.content);
    });
  }

  // --- Carrito ---
  addToCart(product: Producto) {
    // Validar primero si seleccionó tienda
    if (!this.selectedAlmacenId()) {
      this.toast.warning('📍 Selecciona primero la TIENDA de origen.');
      return;
    }

    const currentCart = this.cart();
    const existing = currentCart.findIndex(item => item.product.id === product.id);

    if (existing >= 0) {
      const item = currentCart[existing];
      const newQty = item.cantidad + 1;

      const updatedCart = [...currentCart];
      updatedCart[existing] = {
        ...item,
        cantidad: newQty,
        subtotal: newQty * item.product.precioVenta
      };
      this.cart.set(updatedCart);
    } else {
      this.cart.update(items => [...items, {
        product,
        cantidad: 1,
        subtotal: product.precioVenta
      }]);
    }
  }

  removeFromCart(index: number) {
    this.cart.update(items => items.filter((_, i) => i !== index));
  }

  updateQuantity(index: number, delta: number) {
    const currentCart = this.cart();
    const item = currentCart[index];
    const newQty = item.cantidad + delta;

    if (newQty <= 0) {
      this.removeFromCart(index);
      return;
    }

    const updatedCart = [...currentCart];
    updatedCart[index] = {
      ...item,
      cantidad: newQty,
      subtotal: newQty * item.product.precioVenta
    };
    this.cart.set(updatedCart);
  }

  // --- Selectores ---
  onSelectStore(event: Event) {
    const val = (event.target as HTMLSelectElement).value;
    this.selectedAlmacenId.set(val ? Number(val) : null);
  }

  onSelectClient(event: Event) {
    const val = (event.target as HTMLSelectElement).value;
    // Si val es "null" (string) o vacío, lo seteamos a null real
    this.selectedClientId.set(val && val !== 'null' ? Number(val) : null);
  }

  // --- Proceso de Cobro ---
  async processSale() {
    // 1. Validaciones previas
    if (!this.selectedAlmacenId()) {
      this.toast.error('🛑 Error: Debes indicar de qué ALMACÉN sale la mercancía.');
      return;
    }

    if (this.cart().length === 0) {
      this.toast.warning('⚠️ El carrito está vacío.');
      return;
    }

    // 2. Resolver Cliente (Público General vs Cliente Registrado)
    let finalClientId = this.selectedClientId();

    if (!finalClientId) {
      // Intentamos buscar un cliente genérico en la lista
      const publicoGeneral = this.clientsList().find(c =>
        c.nombreComercial.toLowerCase().includes('publico') ||
        c.nombre.toLowerCase().includes('general')
      );

      if (publicoGeneral) {
        finalClientId = publicoGeneral.id;
      } else if (this.clientsList().length > 0) {
        // Fallback: Usamos el primer cliente disponible (usualmente el dummy creado al inicio)
        finalClientId = this.clientsList()[0].id;
        this.toast.info('Nota: Se asignará al primer cliente disponible (Mostrador).');
      } else {
        this.toast.error('No hay clientes registrados. Crea al menos uno en CRM.');
        return;
      }
    }

    // 3. Confirmación
    const ok = await this.confirm.ask(
      'Confirmar Venta',
      `¿Cobrar $${this.totalVenta()}?`
    );

    if (!ok) return;

    this.loading.set(true);

    // 4. Armar Payload
    const payload: CrearVentaRequest = {
      clienteId: finalClientId!,
      items: this.cart().map(item => ({
        productoId: item.product.id,
        cantidad: item.cantidad,
        almacenId: this.selectedAlmacenId()!
      }))
    };

    // 5. Enviar al Backend
    this.ventasService.create(payload).subscribe({
      next: (venta) => {
        this.loading.set(false);
        this.toast.success(`✅ Venta #${venta.id} registrada con éxito.`);
        this.router.navigate(['/ventas']);
      },
      error: (err) => {
        console.error(err);
        this.loading.set(false);

        if (err.error?.message?.includes('stock')) {
          this.toast.error('⛔ Stock insuficiente en la tienda seleccionada.');
        } else {
          this.toast.error('Error al procesar la venta. Intenta nuevamente.');
        }
      }
    });
  }
}
