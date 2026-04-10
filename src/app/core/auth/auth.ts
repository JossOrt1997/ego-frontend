import { inject, Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, tap, catchError, Observable, throwError, switchMap, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, LoginResponse, User } from '../models/api.models';

export interface RegisterRequest {
  nombre: string;
  email: string;
  password: string;
  nombreEmpresa: string;
  plan: 'FREE';
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/auth`;

  #currentUser = signal<User | null>(null);
  currentUser = this.#currentUser.asReadonly();
  isAuthenticated = computed(() => !!this.currentUser());
  isPro = computed(() => this.currentUser()?.plan === 'PRO');

  constructor() {
    this.loadSession();
  }

  // --- LOGIN ---
  login(credentials: { email: string; password: string }): Observable<User> {
    return this.http.post<ApiResponse<LoginResponse>>(`${this.API_URL}/login`, credentials).pipe(
      map(res => res.data),
      tap(data => this.saveSession(data)), // Guarda tokens
      switchMap(() => this.getProfile()),  // Encadena para obtener datos completos
      tap(user => this.saveUserToStorage(user))
    );
  }

  // --- REGISTER ---
  register(data: RegisterRequest): Observable<User> {
    return this.http.post<ApiResponse<LoginResponse>>(`${this.API_URL}/register`, data).pipe(
      map(res => res.data),
      tap(data => {
        this.saveSession(data); // Reutilizamos saveSession
        // Nota: Si el backend no loguea automáticamente al registrar,
        // aquí tendrías que hacer login manual. Asumimos que devuelve tokens.
      }),
      switchMap(() => this.getProfile()),
      tap(user => this.saveUserToStorage(user))
    );
  }

  // --- PERFIL ---
  getProfile(): Observable<User> {
    return this.http.get<ApiResponse<User>>(`${this.API_URL}/me`).pipe(
      map(res => res.data),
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

    return this.http.post<ApiResponse<LoginResponse>>(`${this.API_URL}/refresh-token`, { refreshToken: token }).pipe(
      map(res => res.data),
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
}
