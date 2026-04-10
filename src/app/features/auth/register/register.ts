import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, RegisterRequest } from '../../../core/auth/auth';
import { ToastService } from '../../../core/services/toast.service';
import {CustomValidators} from '../../../shared/utils/custom-valitators';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  isLoading = signal(false);

  registerForm = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    // Uso del validador de contraseña fuerte
    password: ['', [Validators.required, CustomValidators.strongPassword]],
    nombreEmpresa: ['', [Validators.required]]
  });

  onSubmit() {
    if (this.isLoading()) return;

    if (this.registerForm.invalid) {
      this.toast.warning('Por favor corrige los errores en el formulario.');
      return;
    }

    this.isLoading.set(true);
    const val = this.registerForm.value;

    const payload: RegisterRequest = {
      nombre: val.nombre!,
      email: val.email!,
      password: val.password!,
      nombreEmpresa: val.nombreEmpresa!,
      plan: 'FREE'
    };

    this.authService.register(payload).subscribe({
      next: () => {
        this.toast.success('¡Cuenta creada con éxito! Bienvenido a IDA.');
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.isLoading.set(false);
        if (err.status === 400 && err.error?.details) {
          // Si el correo ya existe, el backend lo dirá aquí
          this.toast.error(err.error.details[0]?.message || 'Error de validación');
        } else {
          this.toast.error('No se pudo crear la cuenta. Intenta más tarde.');
        }
      }
    });
  }
}

export class Register {
}
