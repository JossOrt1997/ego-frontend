import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RolesService, PermisoRequest } from '../../services/roles.service';
import { ToastService } from '../../../../core/services/toast.service'; // <--- NUEVO
import { Rol, PERMISOS_CATALOGO } from '../../../../core/models/api.models';
import { ModalComponent } from '../../../../shared/components/modal/modal';

@Component({
  selector: 'app-roles-manager',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './roles-manager.html',
  styleUrl: './roles-manager.scss'
})
export class RolesManagerComponent {
  private rolesService = inject(RolesService);
  private toast = inject(ToastService); // <--- Inyectar

  roles = signal<Rol[]>([]);
  catalogo = PERMISOS_CATALOGO.filter((m) => m.module === 'CRM' || m.module === 'ERP');

  isModalOpen = signal(false);
  currentRol = signal<Rol | null>(null);
  selectedPermisos = signal<Set<string>>(new Set());
  isSubmitting = signal(false);

  constructor() {
    this.loadRoles();
  }

  loadRoles() {
    this.rolesService.getAll().subscribe({
      next: (data) => this.roles.set(data),
      error: () => this.toast.error('Error al cargar roles')
    });
  }

  openEdit(rol: Rol) {
    this.currentRol.set(rol);
    this.selectedPermisos.set(new Set());
    this.isModalOpen.set(true);
  }

  togglePermiso(codigo: string) {
    const set = this.selectedPermisos();
    if (set.has(codigo)) {
      set.delete(codigo);
    } else {
      set.add(codigo);
    }
    this.selectedPermisos.set(new Set(set));
  }

  isChecked(codigo: string): boolean {
    return this.selectedPermisos().has(codigo);
  }

  savePermisos() {
    const rolId = this.currentRol()?.id;
    if (!rolId) return;

    this.isSubmitting.set(true);
    const selected = this.selectedPermisos();
    const payloads: PermisoRequest[] = this.catalogo.map((grupo) => {
      const mk = (accion: string) => `${grupo.module}_${accion}`;
      return {
        rolId,
        moduloId: grupo.module === 'CRM' ? 1 : 2,
        permisos: {
          crear: selected.has(mk('CREAR')),
          leer: selected.has(mk('LEER')),
          actualizar: selected.has(mk('ACTUALIZAR')),
          borrar: selected.has(mk('BORRAR'))
        }
      };
    });

    let done = 0;
    let failed = false;

    payloads.forEach((payload) => {
      this.rolesService.updatePermisos(payload).subscribe({
        next: () => {
          done += 1;
          if (done === payloads.length && !failed) {
            this.toast.success('Permisos actualizados correctamente');
            this.isModalOpen.set(false);
            this.isSubmitting.set(false);
            this.loadRoles();
          }
        },
        error: () => {
          if (failed) {
            return;
          }

          failed = true;
          this.toast.error('Error al guardar permisos');
          this.isSubmitting.set(false);
        }
      });
    });
  }
}
