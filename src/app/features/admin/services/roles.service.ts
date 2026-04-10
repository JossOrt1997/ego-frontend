import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiResponse, Rol } from '../../../core/models/api.models';
import {environment} from '../../../../environments/environment';
import { unwrapResponse } from '../../../core/models/http-adapters';

export interface PermisoRequest {
  rolId: number;
  moduloId: number;
  permisos: {
    crear: boolean;
    leer: boolean;
    actualizar: boolean;
    borrar: boolean;
  };
}

@Injectable({ providedIn: 'root' })
export class RolesService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/v1/roles`;

  getAll(): Observable<Rol[]> {
    return this.http.get<ApiResponse<any> | any>(`${this.API_URL}`)
      .pipe(map(res => {
        const data = unwrapResponse<any>(res);

        // 👇 CORRECCIÓN DEFENSIVA 👇
        if (Array.isArray(data)) {
          return data;
        }

        if (data && Array.isArray(data.content)) {
          return data.content;
        }

        return [];
      }));
  }

  // ... (resto de métodos create/update igual)
  create(rol: Partial<Rol>): Observable<Rol> {
    return this.http.post<ApiResponse<Rol> | Rol>(this.API_URL, rol)
      .pipe(map(res => unwrapResponse<Rol>(res)));
  }

  updatePermisos(payload: PermisoRequest): Observable<void> {
    return this.http.post<ApiResponse<void> | void>(`${this.API_URL}/permisos`, payload)
      .pipe(map(() => void 0));
  }
}
