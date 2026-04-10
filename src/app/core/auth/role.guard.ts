import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth';
import { ToastService } from '../services/toast.service';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const toast = inject(ToastService);

  const user = authService.currentUser();

  // 1. Validación básica de sesión
  if (!user) {
    router.navigate(['/login']);
    return false;
  }

  const requiredRoles = route.data['roles'] as Array<string>;

  if (!requiredRoles || requiredRoles.length === 0) {
    return true;
  }

  // 👇 CORRECCIÓN AQUÍ:
  // Normalizamos el rol a un string seguro.
  // Buscamos 'rol' O 'rolNombre' (según venga del backend) y si no hay, ''
  const userRole = user.rol || user.rolNombre || '';

  // Ahora 'userRole' es string garantizado, TypeScript es feliz
  if (requiredRoles.includes(userRole)) {
    return true;
  }

  // 5. ACCESO DENEGADO
  toast.error('⛔ Acceso Denegado: No tienes permisos para esta sección.');
  router.navigate(['/dashboard']);
  return false;
};
