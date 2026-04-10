import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiResponse, PageResponse, Venta, CrearVentaRequest } from '../../../core/models/api.models';
import {environment} from '../../../../environments/environment';
import { toPage, unwrapResponse } from '../../../core/models/http-adapters';

@Injectable({
  providedIn: 'root'
})
export class VentasService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/v1/ventas`;

  getAll(page: number = 0, size: number = 10): Observable<PageResponse<Venta>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sort', 'fecha,desc'); // Las más recientes primero

    return this.http.get<ApiResponse<PageResponse<Venta> | Venta[]> | PageResponse<Venta> | Venta[]>(this.API_URL, { params })
      .pipe(map(res => toPage(unwrapResponse<PageResponse<Venta> | Venta[]>(res))));
  }

  getById(id: number): Observable<Venta> {
    return this.http.get<ApiResponse<Venta> | Venta>(`${this.API_URL}/${id}`)
      .pipe(map(res => unwrapResponse<Venta>(res)));
  }

  create(venta: CrearVentaRequest): Observable<Venta> {
    return this.http.post<ApiResponse<Venta> | Venta>(this.API_URL, venta)
      .pipe(map(res => unwrapResponse<Venta>(res)));
  }
}
