import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DataTableComponent } from '../../../../shared/components/data-table/data-table';
import { ModalComponent } from '../../../../shared/components/modal/modal';
import { UsuariosService } from '../../services/usuarios.service';
import { RolesService } from '../../services/roles.service';
import { AuthService } from '../../../../core/auth/auth'; // <--- 1. IMPORTAR AUTH
import { User, PageResponse, Rol } from '../../../../core/models/api.models';
import { TableColumn } from '../../../../shared/models/ui.models';

@Component({
  selector: 'app-users-list',
  standalone: true,
  imports: [CommonModule, DataTableComponent, ModalComponent, ReactiveFormsModule],
  templateUrl: './users-list.html',
  styleUrl: './users-list.scss'
})
export class UsersListComponent {
  private usuariosService = inject(UsuariosService);
  private rolesService = inject(RolesService);
  private authService = inject(AuthService); // <--- 2. INYECTAR AUTH
  private fb = inject(FormBuilder);

  // Estados
  loading = signal(false);
  usersData = signal<PageResponse<User> | null>(null);
  rolesList = signal<Rol[]>([]);

  // Modal
  isModalOpen = signal(false);
  isSubmitting = signal(false);
  currentId = signal<number | null>(null);

  // Formulario
  userForm = this.fb.group({
    nombre: ['', Validators.required],
    apellido: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: [''],
    rolId: [null as number | null, Validators.required],
    isActive: [true]
  });

  columns: TableColumn[] = [
    // Cambiamos 'nombre' por 'personaNombre'
    { key: 'personaNombre', label: 'Nombre' },

    // Podemos agregar el apellido si quieres
    { key: 'personaApellido', label: 'Apellido' },

    { key: 'email', label: 'Correo' },

    // Cambiamos 'rol' por 'rolNombre'
    { key: 'rolNombre', label: 'Rol', type: 'badge' },

    { key: 'isActive', label: 'Activo', type: 'badge' }
  ];

  constructor() {
    this.loadData();
    this.loadRoles();
  }

  loadData(page: number = 0) {
    this.loading.set(true);
    this.usuariosService.getAll(page).subscribe({
      next: (data) => {
        this.usersData.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  loadRoles() {
    this.rolesService.getAll().subscribe(roles => this.rolesList.set(roles));
  }

  openModal(user?: User) {
    this.userForm.reset({ isActive: true });

    if (user) {
      this.currentId.set(user.id);
      this.userForm.get('password')?.clearValidators();
      this.userForm.get('password')?.updateValueAndValidity();

      this.userForm.patchValue({
        nombre: user.nombre,
        apellido: user.apellido,
        email: user.email,
        isActive: true
        // rolId: user.rolId (Asegúrate que el backend lo envíe o mapealo)
      });
    } else {
      this.currentId.set(null);
      this.userForm.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
      this.userForm.get('password')?.updateValueAndValidity();
    }
    this.isModalOpen.set(true);
  }

  handleAction(event: { action: string, row: User }) {
    if (event.action === 'edit') this.openModal(event.row);
    if (event.action === 'delete') {
      if(confirm(`¿Estás seguro de eliminar a ${event.row.email}?`)) {
        this.usuariosService.delete(event.row.id).subscribe(() => this.loadData());
      }
    }
  }

  onSubmit() {
    if (this.userForm.invalid) return;

    const currentUser = this.authService.currentUser();
    if (!currentUser?.empresaId) {
      alert('Error de Sesión: No se identifica tu empresa. Por favor cierra sesión e ingresa nuevamente.');
      return;
    }

    this.isSubmitting.set(true);
    const formValue = this.userForm.value;
    const id = this.currentId();



    // Obtenemos el ID de la empresa del usuario actual (el admin)
    const currentEmpresaId = this.authService.currentUser()?.empresaId;

    // Preparar payload
    const requestData: any = {
      ...formValue,
      rolId: Number(formValue.rolId),
      empresaId: currentUser.empresaId // 👇 Usamos el valor validado
    };

    const request$ = id
      ? this.usuariosService.update(id, requestData)
      : this.usuariosService.create(requestData);

    request$.subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.isModalOpen.set(false);
        this.loadData();
        alert(id ? 'Usuario actualizado.' : 'Usuario creado exitosamente.');
      },
      error: (err) => {
        this.isSubmitting.set(false);
        if (err.status === 400 && err.error?.details) {
          err.error.details.forEach((detail: any) => {
            const control = this.userForm.get(detail.field);
            if (control) control.setErrors({ serverError: detail.message });
          });
        } else {
          console.error(err);
          alert('Error al guardar el usuario. Verifica la consola.');
        }
      }
    });
  }
}
