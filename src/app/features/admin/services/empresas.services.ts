import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiResponse, PageResponse, Empresa } from '../../../core/models/api.models';
import {environment} from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class EmpresasService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/superadmin/empresas`;

  getAll(page: number = 0, size: number = 10, search: string = ''): Observable<PageResponse<Empresa>> {
    let params = new HttpParams().set('page', page).set('size', size);
    // Agrega search si tu backend lo soporta en este endpoint
    return this.http.get<ApiResponse<PageResponse<Empresa>>>(this.API_URL, { params })
      .pipe(map(res => res.data));
  }

  update(id: number, data: Partial<Empresa>): Observable<Empresa> {
    return this.http.put<ApiResponse<Empresa>>(`${this.API_URL}/${id}`, data)
      .pipe(map(res => res.data));
  }

  // Método auxiliar para crear empresas si fuera necesario manualmente
  create(data: Partial<Empresa>): Observable<Empresa> {
    return this.http.post<ApiResponse<Empresa>>(this.API_URL, data)
      .pipe(map(res => res.data));
  }
}
