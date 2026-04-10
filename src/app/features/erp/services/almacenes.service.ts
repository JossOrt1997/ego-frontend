import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { ApiResponse, PageResponse } from '../../../core/models/api.models';
import {environment} from '../../../../environments/environment';
import { toPage, unwrapResponse } from '../../../core/models/http-adapters';

export interface Almacen {
  id: number;
  nombre: string;
  direccion?: string;
}

@Injectable({ providedIn: 'root' })
export class AlmacenesService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/v1/almacenes`;

  // 1. getAll: Adaptado para convertir Array -> PageResponse
  getAll(page: number = 0, size: number = 10, search: string = ''): Observable<PageResponse<Almacen>> {
    // Nota: Aunque enviamos params, este endpoint específico parece ignorarlos y devolver todo.
    let params = new HttpParams();
    if (search) params = params.set('search', search);

    return this.http.get<ApiResponse<PageResponse<Almacen> | Almacen[]> | PageResponse<Almacen> | Almacen[]>(this.API_URL, { params })
      .pipe(map(res => toPage(unwrapResponse<PageResponse<Almacen> | Almacen[]>(res))));
  }

  // 2. getList: Ahora es más simple, reutiliza la lógica anterior
  getList(): Observable<Almacen[]> {
    return this.getAll().pipe(
      map(page => page.content) // Extraemos el array que acabamos de envolver
    );
  }

  create(almacen: Partial<Almacen>): Observable<Almacen> {
    return this.http.post<ApiResponse<Almacen> | Almacen>(this.API_URL, almacen)
      .pipe(map(res => unwrapResponse<Almacen>(res)));
  }

  update(id: number, almacen: Partial<Almacen>): Observable<Almacen> {
    return this.http.put<ApiResponse<Almacen> | Almacen>(`${this.API_URL}/${id}`, almacen)
      .pipe(map(res => unwrapResponse<Almacen>(res)));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<null>>(`${this.API_URL}/${id}`)
      .pipe(map(() => void 0));
  }
}
