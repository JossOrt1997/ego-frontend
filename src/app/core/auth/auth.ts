import { inject, Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, tap, catchError, Observable, throwError, switchMap, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, LoginResponse, User } from '../models/api.models';
import { unwrapResponse } from '../models/http-adapters';

export interface RegisterRequest {
  email: string;
  password: string;
  nombreEmpresa: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/v1/auth`;
  private readonly TEST_ENDPOINT_URL = `${environment.apiUrl}/v1/test/hello`;

  #currentUser = signal<User | null>(null);
  currentUser = this.#currentUser.asReadonly();
  isAuthenticated = computed(() => !!this.currentUser());
  isPro = computed(() => this.currentUser()?.plan === 'PRO');

  constructor() {
    this.loadSession();
  }

  // --- LOGIN ---
  login(credentials: { email: string; password: string }): Observable<User> {
    return this.http.post<ApiResponse<LoginResponse> | LoginResponse>(`${this.API_URL}/login`, credentials).pipe(
      map(res => unwrapResponse<LoginResponse>(res)),
      tap(data => this.saveSession(data)), // Guarda tokens
      switchMap(() => this.getProfile()),
      tap(user => this.saveUserToStorage(user))
    );
  }

  // --- REGISTER ---
  register(data: RegisterRequest): Observable<void> {
    return this.http.post<void>(`${this.API_URL}/register`, data).pipe(map(() => void 0));
  }

  // --- PERFIL ---
  getProfile(): Observable<User> {
    return this.http.get<string>(this.TEST_ENDPOINT_URL).pipe(
      map((message) => this.mapTestMessageToUser(message)),
      tap(user => {
        this.#currentUser.set(user);
        this.saveUserToStorage(user);
      })
    );
  }

  // --- LOGOUT & REFRESH ---
  logout(): void {
    const refreshToken = localStorage.getItem('ida_refresh_token');
    if (refreshToken) {
      this.http.post(`${this.API_URL}/logout`, { refreshToken }).subscribe();
    }
    this.clearSession();
  }

  refreshToken(): Observable<string> {
    const token = localStorage.getItem('ida_refresh_token');
    if (!token) return throwError(() => new Error('No refresh token'));

    return this.http.post<ApiResponse<LoginResponse> | LoginResponse>(`${this.API_URL}/refresh`, { refreshToken: token }).pipe(
      map(res => unwrapResponse<LoginResponse>(res)),
      tap(data => this.saveSession(data)),
      map(data => data.accessToken),
      catchError(err => {
        this.logout();
        return throwError(() => err);
      })
    );
  }

  getToken(): string | null {
    return localStorage.getItem('ida_access_token');
  }

  // --- HELPERS PRIVADOS ---

  // Guarda Tokens
  private saveSession(data: LoginResponse): void {
    localStorage.setItem('ida_access_token', data.accessToken);
    localStorage.setItem('ida_refresh_token', data.refreshToken);
  }

  // Guarda Usuario
  private saveUserToStorage(user: User): void {
    localStorage.setItem('ida_user', JSON.stringify(user));
    this.#currentUser.set(user);
  }

  private clearSession(): void {
    localStorage.removeItem('ida_access_token');
    localStorage.removeItem('ida_refresh_token');
    localStorage.removeItem('ida_user');
    this.#currentUser.set(null);
  }

  private loadSession(): void {
    const storedUser = localStorage.getItem('ida_user');
    const accessToken = localStorage.getItem('ida_access_token');
    if (storedUser && accessToken) {
      try {
        this.#currentUser.set(JSON.parse(storedUser));
      } catch {
        this.clearSession();
      }
    }
  }

  private mapTestMessageToUser(message: string): User {
    const emailMatch = /Hola\s+(.+?)!/.exec(message || '');
    const email = emailMatch?.[1] || 'usuario@ida.local';

    const stored = this.#currentUser();
    const tokenRole = this.extractRoleFromToken(this.getToken());

    return {
      id: stored?.id ?? 0,
      email,
      nombre: stored?.nombre || email.split('@')[0],
      rol: tokenRole || stored?.rol || stored?.rolNombre || 'ADMIN',
      rolNombre: tokenRole || stored?.rolNombre || stored?.rol || 'ADMIN',
      plan: stored?.plan || 'FREE',
      empresaId: stored?.empresaId ?? 0,
      authorities: stored?.authorities || []
    };
  }

  private extractRoleFromToken(token: string | null): string | null {
    if (!token) {
      return null;
    }

    const parts = token.split('.');
    if (parts.length < 2) {
      return null;
    }

    try {
      const payload = JSON.parse(atob(parts[1]));
      return typeof payload.rol === 'string' ? payload.rol : null;
    } catch {
      return null;
    }
  }
}
