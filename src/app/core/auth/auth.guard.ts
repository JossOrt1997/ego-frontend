import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth'; // Importamos desde el archivo auth.ts hermano

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Usamos la señal para ver si está logueado
  if (authService.isAuthenticated()) {
    return true;
  }

  // Si no, al login
  router.navigate(['/login']);
  return false;
};
