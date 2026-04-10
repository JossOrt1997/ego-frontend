import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth';
import { ToastService } from '../services/toast.service'; // <--- Importar

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const toast = inject(ToastService); // <--- Inyectar servicio funcionalmente

  const token = authService.getToken();
  let authReq = req;

  // Inyectar token si existe
  if (token) {
    authReq = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Si el error es 401 y NO estamos intentando loguearnos o refrescar
      if (error.status === 401 && !req.url.includes('auth/login') && !req.url.includes('auth/refresh-token')) {

        // Intentar refrescar el token silenciosamente
        return authService.refreshToken().pipe(
          switchMap((newToken) => {
            // Si funciona, reintentar la petición original
            const newReq = req.clone({
              setHeaders: { Authorization: `Bearer ${newToken}` }
            });
            return next(newReq);
          }),
          catchError((refreshErr) => {
            // Si falla el refresh, la sesión murió definitivamente
            authService.logout();

            // 👇 Notificación Clave
            toast.info('Tu sesión ha expirado por seguridad. Por favor ingresa nuevamente.');

            router.navigate(['/login']);
            return throwError(() => refreshErr);
          })
        );
      }

      // Propagar otros errores para que los componentes los manejen
      return throwError(() => error);
    })
  );
};
