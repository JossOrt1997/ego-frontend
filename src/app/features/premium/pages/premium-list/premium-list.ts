import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

// Servicios
import { AuthService } from '../../../../core/auth/auth';
import { ToastService } from '../../../../core/services/toast.service';
// Reutilizamos el servicio de módulos que creamos para el admin
import { ModulosService } from '../../../admin/services/modulos.service';

// Modelos
import { Modulo } from '../../../../core/models/api.models';

@Component({
  selector: 'app-premium-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './premium-list.html',
  styleUrl: './premium-list.scss'
})
export class PremiumListComponent {
  private authService = inject(AuthService);
  private modulosService = inject(ModulosService); // <--- Inyección del servicio de datos
  private toast = inject(ToastService);

  // Usamos la señal del AuthService para reactividad instantánea
  isPro = this.authService.isPro;

  // Lista dinámica de módulos (Señales)
  modules = signal<Modulo[]>([]);

  constructor() {
    this.loadModules();
  }

  loadModules() {
    // CAMBIO AQUÍ: Usamos getPublicCatalog()
    this.modulosService.getPublicCatalog().subscribe({
      next: (data) => {
        this.modules.set(data);
      },
      error: (err) => {
        console.error('Error cargando módulos', err);
        // Toast opcional, o fallar silenciosamente mostrando vacío
        // this.toast.error('No se pudo cargar el catálogo.');
      }
    });
  }

  upgrade() {
    this.toast.info('Redirigiendo a pasarela de pago segura...');
    // Aquí iría la integración con Stripe o PayPal
    // window.location.href = 'https://buy.stripe.com/...';
  }
}
