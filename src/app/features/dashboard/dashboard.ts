import { Component, inject, signal } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DashboardService, DashboardStats } from './services/dashboard.service';
import { AuthService } from '../../core/auth/auth';
import { ToastService } from '../../core/services/toast.service'; // <--- Importar

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, CurrencyPipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class DashboardComponent {
  private dashboardService = inject(DashboardService);
  private authService = inject(AuthService);
  private toast = inject(ToastService); // <--- Inyectar

  user = this.authService.currentUser;
  stats = signal<DashboardStats | null>(null);
  loading = signal(true);

  today = new Date();

  constructor() {
    this.loadStats();
  }

  loadStats() {
    this.dashboardService.getStats().subscribe({
      next: (data) => {
        this.stats.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error dashboard:', err);

        // Avisar al usuario pero no romper la UI
        this.toast.error('No se pudieron actualizar los indicadores en tiempo real.');

        // Setear ceros para que la UI se renderice
        this.stats.set({
          totalUsuarios: 0,
          ventasMes: 0,
          clientesActivos: 0,
          productosBajoStock: 0,
          totalEmpresas: 0
        });

        this.loading.set(false);
      }
    });
  }
}
