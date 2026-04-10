import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, PageResponse, AuditLog } from '../../../core/models/api.models';

@Injectable({ providedIn: 'root' })
export class AuditService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/logs`;

  getAll(page: number = 0, size: number = 20): Observable<PageResponse<AuditLog>> {
    const params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sort', 'timestamp,desc'); // Lo más reciente primero

    return this.http.get<ApiResponse<PageResponse<AuditLog>>>(this.API_URL, { params })
      .pipe(map(res => res.data));
  }
}
