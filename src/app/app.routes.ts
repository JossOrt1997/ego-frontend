import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login';
import { MainLayoutComponent } from './layout/main-layout/main-layout';
import { authGuard } from './core/auth/auth.guard';
import {RegisterComponent} from './features/auth/register/register';

export const routes: Routes = [
  // 1. Login (Público)
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  // 2. Aplicación Principal (Protegida)
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

      // --- Dashboard (Todos) ---
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard').then(m => m.DashboardComponent)
      },

      // --- Módulos de Negocio (Admin y User) ---
      {
        path: 'ventas',
        loadComponent: () => import('./features/ventas/pages/ventas-list/ventas-list').then(m => m.VentasListComponent)
      },
      {
        path: 'ventas/nueva',
        loadComponent: () => import('./features/ventas/pages/ventas-create/ventas-create').then(m => m.VentasCreateComponent)
      },
      {
        path: 'clientes',
        loadComponent: () => import('./features/crm/pages/clientes-list/clientes-list').then(m => m.ClientesListComponent)
      },
      {
        path: 'productos',
        loadComponent: () => import('./features/erp/pages/productos-list/productos-list').then(m => m.ProductosListComponent)
      },
      {
        path: 'almacenes',
        loadComponent: () => import('./features/erp/pages/almacenes-list/almacenes-list').then(m => m.AlmacenesListComponent)
      },
      {
        path: 'categorias',
        loadComponent: () => import('./features/erp/pages/categorias-list/categorias-list').then(m => m.CategoriasListComponent)
      },
      {
        path: 'inventario',
        loadComponent: () => import('./features/erp/pages/inventory-report/inventory-report').then(m => m.InventoryReportComponent)
      },

    ]
  },

  // 3. Página 404 (Para cualquier ruta no encontrada)
  // IMPORTANTE: Debe ir al final y fuera del 'children' del layout si quieres pantalla completa,
  // o dentro si quieres que se vea el menú. Usualmente es pantalla completa.
  {
    path: '**',
    loadComponent: () => import('./shared/pages/not-found/not-found').then(m => m.NotFoundComponent)
  }
];
