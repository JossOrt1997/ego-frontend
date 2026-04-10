import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, PageResponse, Inventario } from '../../../core/models/api.models';

@Injectable({ providedIn: 'root' })
export class InventarioService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/inventarios`;

  getAll(page: number = 0, size: number = 20): Observable<PageResponse<Inventario>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sort', 'updatedAt,desc');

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
        return data;
      })
    );
  }
}
