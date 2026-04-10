import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login';
import { MainLayoutComponent } from './layout/main-layout/main-layout';
import { authGuard } from './core/auth/auth.guard';
import { roleGuard } from './core/auth/role.guard';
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
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'USER', 'SUPER_ADMIN'] },
        loadComponent: () => import('./features/ventas/pages/ventas-list/ventas-list').then(m => m.VentasListComponent)
      },
      {
        path: 'ventas/nueva',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'USER', 'SUPER_ADMIN'] },
        loadComponent: () => import('./features/ventas/pages/ventas-create/ventas-create').then(m => m.VentasCreateComponent)
      },
      {
        path: 'clientes',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'USER', 'SUPER_ADMIN'] },
        loadComponent: () => import('./features/crm/pages/clientes-list/clientes-list').then(m => m.ClientesListComponent)
      },
      {
        path: 'productos',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'USER', 'SUPER_ADMIN'] },
        loadComponent: () => import('./features/erp/pages/productos-list/productos-list').then(m => m.ProductosListComponent)
      },
      {
        path: 'almacenes',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'SUPER_ADMIN'] },
        loadComponent: () => import('./features/erp/pages/almacenes-list/almacenes-list').then(m => m.AlmacenesListComponent)
      },

      // --- Módulos Sensibles (Solo Admin) ---
      {
        path: 'usuarios',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'SUPER_ADMIN'] },
        loadComponent: () => import('./features/admin/pages/users-list/users-list').then(m => m.UsersListComponent)
      },
      {
        path: 'admin/roles',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
        loadComponent: () => import('./features/admin/pages/roles-manager/roles-manager').then(m => m.RolesManagerComponent)
      },

      // --- Módulos Superadmin (Solo Super) ---
      {
        path: 'superadmin/empresas',
        canActivate: [roleGuard],
        data: { roles: ['SUPER_ADMIN'] }, // <--- Esto asegura que Joss (ADMIN) no pase
        loadComponent: () => import('./features/admin/pages/companies-manager/companies-manager').then(m => m.CompaniesManagerComponent)
      },

      // --- Premium ---
      {
        path: 'modulos',
        loadComponent: () => import('./features/premium/pages/premium-list/premium-list').then(m => m.PremiumListComponent)
      },
      {
        path: 'perfil',
        loadComponent: () => import('./features/profile/pages/profile-view/profile-view').then(m => m.ProfileViewComponent)
      },{
        path: 'categorias',
        loadComponent: () => import('./features/erp/pages/categorias-list/categorias-list').then(m => m.CategoriasListComponent)
      },
      {
        path: 'inventario', // Ruta nueva
        loadComponent: () => import('./features/erp/pages/inventory-report/inventory-report').then(m => m.InventoryReportComponent)
      },

      {
        path: 'auditoria',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'SUPER_ADMIN'] },
        loadComponent: () => import('./features/admin/pages/audit-list/audit-list').then(m => m.AuditListComponent)
      },

      {
        path: 'superadmin/modulos',
        canActivate: [roleGuard],
        data: { roles: ['SUPER_ADMIN'] },
        loadComponent: () => import('./features/admin/pages/modules-manager/modules-manager').then(m => m.ModulesManagerComponent)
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
