import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { AuthService } from '../../../core/auth/auth';
import { ApiResponse } from '../../../core/models/api.models';
import {environment} from '../../../../environments/environment';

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

  getStats(): Observable<DashboardStats> {
    const rol = this.auth.currentUser()?.rol;

    // Decidimos la URL según el rol
    const endpoint = rol === 'SUPER_ADMIN'
      ? '/superadmin/dashboard-stats'
      : '/dashboard-stats';

    return this.http.get<ApiResponse<DashboardStats>>(`${environment.apiUrl}${endpoint}`)
      .pipe(map(res => res.data));
  }
}
