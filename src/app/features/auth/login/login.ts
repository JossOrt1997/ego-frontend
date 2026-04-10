import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router'; // Asegúrate de importar RouterLink si lo usas en HTML
import { AuthService } from '../../../core/auth/auth';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  isLoading = signal(false);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  onSubmit() {
    if (this.loginForm.invalid) {
      this.toast.warning('Por favor ingresa un correo y contraseña válidos.');
      return;
    }

    this.isLoading.set(true);
    const { email, password } = this.loginForm.value;

    this.authService.login({ email: email!, password: password! })
      .subscribe({
        next: (user) => {
          const nombre = user.personaNombre || user.nombre || 'Usuario';
          this.toast.success(`¡Bienvenido de nuevo, ${nombre}!`);
          this.router.navigate(['/']);
        },
        error: (err) => {
          console.error(err);
          this.isLoading.set(false);
          if (err.status === 401 || err.status === 403) {
            this.toast.error('Credenciales incorrectas.');
          } else {
            this.toast.error('Error de conexión.');
          }
        },
        complete: () => this.isLoading.set(false)
      });
  }
}
