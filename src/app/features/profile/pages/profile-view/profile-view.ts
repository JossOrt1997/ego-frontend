import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProfileService } from '../../services/profile.service';
import { AuthService } from '../../../../core/auth/auth';
import { ToastService } from '../../../../core/services/toast.service';
import {CustomValidators} from '../../../../shared/utils/custom-valitators';

@Component({
  selector: 'app-profile-view',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile-view.html',
  styleUrl: './profile-view.scss'
})
export class ProfileViewComponent {
  private profileService = inject(ProfileService);
  private authService = inject(AuthService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);

  user = this.authService.currentUser;

  // Formulario de Datos
  infoForm = this.fb.group({
    nombre: ['', Validators.required],
    apellido: ['', Validators.required]
  });

  // Formulario de Password
  passForm = this.fb.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, CustomValidators.strongPassword]],
    confirmPassword: ['', Validators.required]
  });

  constructor() {
    // Cargar datos actuales
    const u = this.user();
    if (u) {
      this.infoForm.patchValue({
        nombre: u.personaNombre || u.nombre,
        apellido: u.personaApellido || u.apellido
      });
    }
  }

  updateInfo() {
    if (this.infoForm.invalid) return;

    this.profileService.updateMe(this.infoForm.value as any).subscribe({
      next: (updatedUser) => {
        this.toast.success('Información actualizada.');
        // Forzar recarga del perfil en el AuthService para actualizar el Sidebar
        this.authService.getProfile().subscribe();
      },
      error: () => this.toast.error('Error al actualizar perfil.')
    });
  }

  changePassword() {
    if (this.passForm.invalid) return;

    const { currentPassword, newPassword, confirmPassword } = this.passForm.value;

    if (newPassword !== confirmPassword) {
      this.toast.warning('Las contraseñas nuevas no coinciden.');
      return;
    }

    this.profileService.changePassword(currentPassword!, newPassword!).subscribe({
      next: () => {
        this.toast.success('Contraseña cambiada correctamente.');
        this.passForm.reset();
      },
      error: (err) => {
        // El backend suele devolver 400 si la contraseña actual es incorrecta
        this.toast.error(err.error?.message || 'Error al cambiar contraseña.');
      }
    });
  }
}
