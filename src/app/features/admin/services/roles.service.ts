import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiResponse, Rol } from '../../../core/models/api.models';
import {environment} from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class RolesService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/roles`;

  getAll(): Observable<Rol[]> {
    return this.http.get<ApiResponse<any>>(this.API_URL)
      .pipe(map(res => {
        // 👇 CORRECCIÓN DEFENSIVA 👇
        const data = res.data;

        // Caso A: El backend devuelve un Array directo
        if (Array.isArray(data)) {
          return data;
        }

        // Caso B: El backend devuelve Paginación (PageResponse)
        // Buscamos la propiedad 'content'
        if (data && Array.isArray(data.content)) {
          return data.content;
        }

        // Caso C: Fallback (evita que rompa el @for)
        return [];
      }));
  }

  // ... (resto de métodos create/update igual)
  create(rol: Partial<Rol>): Observable<Rol> {
    return this.http.post<ApiResponse<Rol>>(this.API_URL, rol)
      .pipe(map(res => res.data));
  }

  updatePermisos(id: number, permisos: string[]): Observable<void> {
    return this.http.put<ApiResponse<void>>(`${this.API_URL}/${id}/permisos`, { rolId: id, permisos })
      .pipe(map(() => void 0));
  }
}
