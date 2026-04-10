import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RolesService } from '../../services/roles.service';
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
  catalogo = PERMISOS_CATALOGO;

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
    this.selectedPermisos.set(new Set(rol.permisos || []));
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
    const listaPermisos = Array.from(this.selectedPermisos());

    this.rolesService.updatePermisos(rolId, listaPermisos).subscribe({
      next: () => {
        this.toast.success('Permisos actualizados correctamente'); // <--- TOAST
        this.isModalOpen.set(false);
        this.isSubmitting.set(false);
        this.loadRoles();
      },
      error: () => {
        this.toast.error('Error al guardar permisos');
        this.isSubmitting.set(false);
      }
    });
  }
}
