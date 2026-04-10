import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment'; // Uso de Environment
import { ApiResponse, User } from '../../../core/models/api.models';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private http = inject(HttpClient);
  // Endpoint base: /api/profile
  private readonly API_URL = `${environment.apiUrl}/profile`;

  updateMe(data: Partial<User>): Observable<User> {
    return this.http.put<ApiResponse<User>>(`${this.API_URL}/me`, data)
      .pipe(map(res => res.data));
  }

  changePassword(currentPassword: string, newPassword: string): Observable<void> {
    return this.http.post<ApiResponse<void>>(`${this.API_URL}/change-password`, {
      currentPassword,
      newPassword
    }).pipe(map(() => void 0));
  }
}
