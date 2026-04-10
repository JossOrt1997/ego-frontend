import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiResponse, PageResponse, Producto, Categoria } from '../../../core/models/api.models';
import {environment} from '../../../../environments/environment';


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
  private readonly API_URL = environment.apiUrl;

  // --- PRODUCTOS ---

  getAll(page: number = 0, size: number = 10, search: string = ''): Observable<PageResponse<Producto>> {
    let params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sort', 'id,desc');

    if (search) params = params.set('search', search);

    return this.http.get<ApiResponse<PageResponse<Producto>>>(`${this.API_URL}/productos`, { params })
      .pipe(map(res => res.data));
  }

  create(producto: Partial<Producto>): Observable<Producto> {
    return this.http.post<ApiResponse<Producto>>(`${this.API_URL}/productos`, producto)
      .pipe(map(res => res.data));
  }

  update(id: number, producto: Partial<Producto>): Observable<Producto> {
    return this.http.put<ApiResponse<Producto>>(`${this.API_URL}/productos/${id}`, producto)
      .pipe(map(res => res.data));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<null>>(`${this.API_URL}/productos/${id}`)
      .pipe(map(() => void 0));
  }

  // --- CATEGORÍAS (Para el Dropdown) ---

  getCategorias(): Observable<Categoria[]> {
    // Asumimos que este endpoint devuelve una lista sin paginar o usamos la primera página
    return this.http.get<ApiResponse<any>>(`${this.API_URL}/categorias`)
      .pipe(map(res => {
        // Si el backend devuelve paginación, extraemos el contenido. Si es lista directa, la devolvemos.
        return Array.isArray(res.data) ? res.data : (res.data.content || []);
      }));
  }

  adjustStock(ajuste: AjusteStockRequest): Observable<any> {
    return this.http.post<ApiResponse<any>>(`${this.API_URL}/inventarios/ajustar`, ajuste)
      .pipe(map(res => res.data));
  }
}
