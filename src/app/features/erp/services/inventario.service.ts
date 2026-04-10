import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, PageResponse, Inventario } from '../../../core/models/api.models';
import { toPage, unwrapResponse } from '../../../core/models/http-adapters';

@Injectable({ providedIn: 'root' })
export class InventarioService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/v1/inventario`;

  getAll(page: number = 0, size: number = 20): Observable<PageResponse<Inventario>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sort', 'updatedAt,desc');

    return this.http.get<ApiResponse<PageResponse<Inventario> | Inventario[]> | PageResponse<Inventario> | Inventario[]>(this.API_URL, { params })
      .pipe(map(res => toPage(unwrapResponse<PageResponse<Inventario> | Inventario[]>(res))));
  }
}
