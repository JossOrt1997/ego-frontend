import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiResponse, PageResponse, Producto, Categoria } from '../../../core/models/api.models';
import {environment} from '../../../../environments/environment';
import { toPage, unwrapResponse } from '../../../core/models/http-adapters';


export interface AjusteStockRequest {
  productoId: number;
  almacenId: number;
  cantidad: number;
  tipoMovimiento: 'AJUSTE_MANUAL';
}

@Injectable({
  providedIn: 'root'
})


export class ProductosService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/v1`;

  // --- PRODUCTOS ---

  getAll(page: number = 0, size: number = 10, search: string = ''): Observable<PageResponse<Producto>> {
    let params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sort', 'id,desc');

    if (search) params = params.set('search', search);

    return this.http.get<ApiResponse<PageResponse<Producto> | Producto[]> | PageResponse<Producto> | Producto[]>(`${this.API_URL}/productos`, { params })
      .pipe(map(res => toPage(unwrapResponse<PageResponse<Producto> | Producto[]>(res))));
  }

  create(producto: Partial<Producto>): Observable<Producto> {
    return this.http.post<ApiResponse<Producto> | Producto>(`${this.API_URL}/productos`, producto)
      .pipe(map(res => unwrapResponse<Producto>(res)));
  }

  update(id: number, producto: Partial<Producto>): Observable<Producto> {
    return this.http.put<ApiResponse<Producto> | Producto>(`${this.API_URL}/productos/${id}`, producto)
      .pipe(map(res => unwrapResponse<Producto>(res)));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<null>>(`${this.API_URL}/productos/${id}`)
      .pipe(map(() => void 0));
  }

  // --- CATEGORÍAS (Para el Dropdown) ---

  getCategorias(): Observable<Categoria[]> {
    return this.http.get<ApiResponse<PageResponse<Categoria> | Categoria[]> | PageResponse<Categoria> | Categoria[]>(`${this.API_URL}/categorias`)
      .pipe(
        map(res => {
          const data = unwrapResponse<PageResponse<Categoria> | Categoria[]>(res);
          return Array.isArray(data) ? data : data.content;
        })
      );
  }

  adjustStock(ajuste: AjusteStockRequest): Observable<any> {
    return this.http.post<ApiResponse<any> | any>(`${this.API_URL}/inventario/ajustar`, ajuste)
      .pipe(map(res => unwrapResponse<any>(res)));
  }
}
