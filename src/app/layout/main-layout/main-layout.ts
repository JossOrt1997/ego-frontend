import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
//import { RouterModule } from '@angular/router';
// CORRECCIÓN AQUÍ:
import {RouterLink, RouterLinkActive, RouterOutlet} from '@angular/router';
import { AuthService } from '../../core/auth/auth';
import {ToastContainerComponent} from '../../shared/components/toast-container/toast-container';
import {GlobalConfirmComponent} from '../../shared/components/confirm-modal/global-confirm';


@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterLink,
    RouterLinkActive,
    RouterOutlet,
    ToastContainerComponent,
    GlobalConfirmComponent],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss'
})
export class MainLayoutComponent {
  authService = inject(AuthService);
  currentUser = this.authService.currentUser;
  isPro = this.authService.isPro;

  get displayName(): string {
    const user = this.currentUser();
    if (!user) return 'Usuario';

    // Intenta buscar el nombre en este orden de prioridad
    return user.personaNombre || user.nombre || user.email.split('@')[0];
  }

  logout() {
    this.authService.logout();
    window.location.reload();
  }
}
