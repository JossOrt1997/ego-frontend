import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiResponse, PageResponse, Cliente } from '../../../core/models/api.models';
import {environment} from '../../../../environments/environment';
import { toPage, unwrapResponse } from '../../../core/models/http-adapters';

@Injectable({
  providedIn: 'root'
})
export class ClientesService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/v1/clientes`;

  getAll(page: number = 0, size: number = 10, search: string = ''): Observable<PageResponse<Cliente>> {
    // ... (tu código existente de getAll) ...
    let params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sort', 'id,desc');

    if (search) params = params.set('search', search);

    return this.http.get<ApiResponse<PageResponse<Cliente> | Cliente[]> | PageResponse<Cliente> | Cliente[]>(this.API_URL, { params })
      .pipe(map(res => toPage(unwrapResponse<PageResponse<Cliente> | Cliente[]>(res))));
  }

  // 👇 NUEVO MÉTODO
  create(cliente: Partial<Cliente>): Observable<Cliente> {
    return this.http.post<ApiResponse<Cliente> | Cliente>(this.API_URL, cliente)
      .pipe(map(res => unwrapResponse<Cliente>(res)));
  }

  // 👇 NUEVO MÉTODO (Para cuando hagamos editar)
  update(id: number, cliente: Partial<Cliente>): Observable<Cliente> {
    return this.http.put<ApiResponse<Cliente> | Cliente>(`${this.API_URL}/${id}`, cliente)
      .pipe(map(res => unwrapResponse<Cliente>(res)));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<null>>(`${this.API_URL}/${id}`)
      .pipe(map(() => void 0));
  }
}
