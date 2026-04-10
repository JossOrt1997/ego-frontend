import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, PageResponse, Categoria } from '../../../core/models/api.models';

@Injectable({ providedIn: 'root' })
export class CategoriasService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/categorias`;

  // Para la Tabla (Paginado)
  getAll(page: number = 0, size: number = 10, search: string = ''): Observable<PageResponse<Categoria>> {
    let params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sort', 'id,desc');

    if (search) params = params.set('search', search);

    return this.http.get<ApiResponse<any>>(this.API_URL, { params }).pipe(
      map(res => {
        // Adaptador por si el backend devuelve lista directa en lugar de página
        const data = res.data;
        if (Array.isArray(data)) {
          return {
            content: data,
            number: 0,
            size: data.length,
            totalElements: data.length,
            totalPages: 1,
            last: true
          };
        }
        return data; // Si ya es PageResponse
      })
    );
  }

  // Para Selectores (Lista simple)
  getList(): Observable<Categoria[]> {
    return this.getAll(0, 100).pipe(map(page => page.content));
  }

  create(categoria: Partial<Categoria>): Observable<Categoria> {
    return this.http.post<ApiResponse<Categoria>>(this.API_URL, categoria)
      .pipe(map(res => res.data));
  }

  update(id: number, categoria: Partial<Categoria>): Observable<Categoria> {
    return this.http.put<ApiResponse<Categoria>>(`${this.API_URL}/${id}`, categoria)
      .pipe(map(res => res.data));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<null>>(`${this.API_URL}/${id}`)
      .pipe(map(() => void 0));
  }
}
