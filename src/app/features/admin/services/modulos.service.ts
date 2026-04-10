import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, Modulo } from '../../../core/models/api.models';

@Injectable({ providedIn: 'root' })
export class ModulosService {
  private http = inject(HttpClient);

  // URLs diferenciadas
  private readonly ADMIN_URL = `${environment.apiUrl}/superadmin/modulos`; // Para gestión
  private readonly PUBLIC_URL = `${environment.apiUrl}/modulos`;           // Para visualización

  // 1. Para el Superadmin (Gestión completa)
  getAllAdmin(): Observable<Modulo[]> {
    return this.http.get<ApiResponse<any>>(this.ADMIN_URL).pipe(
      map(res => Array.isArray(res.data) ? res.data : (res.data.content || []))
    );
  }

  // 2. Para Usuarios Normales (Solo lectura pública) - NUEVO
  getPublicCatalog(): Observable<Modulo[]> {
    return this.http.get<ApiResponse<any>>(this.PUBLIC_URL).pipe(
      map(res => Array.isArray(res.data) ? res.data : (res.data.content || []))
    );
  }

  // --- Métodos de Escritura (Solo Superadmin) ---

  create(modulo: Partial<Modulo>): Observable<Modulo> {
    return this.http.post<ApiResponse<Modulo>>(this.ADMIN_URL, modulo)
      .pipe(map(res => res.data));
  }

  update(id: number, modulo: Partial<Modulo>): Observable<Modulo> {
    return this.http.put<ApiResponse<Modulo>>(`${this.ADMIN_URL}/${id}`, modulo)
      .pipe(map(res => res.data));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<null>>(`${this.ADMIN_URL}/${id}`)
      .pipe(map(() => void 0));
  }
}
