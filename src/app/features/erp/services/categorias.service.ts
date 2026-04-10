import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, PageResponse, Categoria } from '../../../core/models/api.models';
import { toPage, unwrapResponse } from '../../../core/models/http-adapters';

@Injectable({ providedIn: 'root' })
export class CategoriasService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/v1/categorias`;

  // Para la Tabla (Paginado)
  getAll(page: number = 0, size: number = 10, search: string = ''): Observable<PageResponse<Categoria>> {
    let params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sort', 'id,desc');

    if (search) params = params.set('search', search);

    return this.http.get<ApiResponse<PageResponse<Categoria> | Categoria[]> | PageResponse<Categoria> | Categoria[]>(this.API_URL, { params })
      .pipe(map(res => toPage(unwrapResponse<PageResponse<Categoria> | Categoria[]>(res))));
  }

  // Para Selectores (Lista simple)
  getList(): Observable<Categoria[]> {
    return this.getAll(0, 100).pipe(map(page => page.content));
  }

  create(categoria: Partial<Categoria>): Observable<Categoria> {
    return this.http.post<ApiResponse<Categoria> | Categoria>(this.API_URL, categoria)
      .pipe(map(res => unwrapResponse<Categoria>(res)));
  }

  update(id: number, categoria: Partial<Categoria>): Observable<Categoria> {
    return this.http.put<ApiResponse<Categoria> | Categoria>(`${this.API_URL}/${id}`, categoria)
      .pipe(map(res => unwrapResponse<Categoria>(res)));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<null>>(`${this.API_URL}/${id}`)
      .pipe(map(() => void 0));
  }
}
