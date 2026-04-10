import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { AuthService } from '../../../core/auth/auth';
import { ApiResponse } from '../../../core/models/api.models';
import {environment} from '../../../../environments/environment';
import { unwrapResponse } from '../../../core/models/http-adapters';

export interface DashboardStats {
  // Campos comunes
  totalUsuarios: number;

  // Campos de Admin (Empresa)
  ventasMes?: number;
  clientesActivos?: number;
  productosBajoStock?: number;

  // Campos de Superadmin
  totalEmpresas?: number;
  planMasPopular?: string;
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private readonly MAIN_FALLBACK_ENDPOINT = `${environment.apiUrl}/v1/test/hello`;

  getStats(): Observable<DashboardStats> {
    const rol = this.auth.currentUser()?.rol;

    if (rol === 'SUPER_ADMIN') {
      return this.http
        .get<ApiResponse<DashboardStats> | DashboardStats>(`${environment.apiUrl}/v1/superadmin/dashboard-stats`)
        .pipe(map(res => unwrapResponse<DashboardStats>(res)));
    }

    return this.http
      .get<string>(this.MAIN_FALLBACK_ENDPOINT)
      .pipe(
        map(() => ({
          totalUsuarios: 1,
          ventasMes: 0,
          clientesActivos: 0,
          productosBajoStock: 0
        }))
      );
  }
}
