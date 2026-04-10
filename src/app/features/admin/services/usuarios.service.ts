import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiResponse, PageResponse, User } from '../../../core/models/api.models';
import {environment} from '../../../../environments/environment';

export interface CreateUserRequest {
  nombre: string;
  apellido: string;
  email: string;
  password?: string; // Opcional en edición
  rolId: number;
  isActive: boolean;
  empresaId?: number; // El backend lo toma del token usualmente
}

@Injectable({ providedIn: 'root' })
export class UsuariosService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/usuarios`;

  getAll(page: number = 0, size: number = 10, search: string = ''): Observable<PageResponse<User>> {
    let params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sort', 'id,desc');

    if (search) params = params.set('search', search);

    return this.http.get<ApiResponse<PageResponse<User>>>(this.API_URL, { params })
      .pipe(map(res => res.data));
  }

  create(user: CreateUserRequest): Observable<User> {
    return this.http.post<ApiResponse<User>>(this.API_URL, user)
      .pipe(map(res => res.data));
  }

  update(id: number, user: Partial<CreateUserRequest>): Observable<User> {
    return this.http.put<ApiResponse<User>>(`${this.API_URL}/${id}`, user)
      .pipe(map(res => res.data));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<null>>(`${this.API_URL}/${id}`)
      .pipe(map(() => void 0));
  }
}
