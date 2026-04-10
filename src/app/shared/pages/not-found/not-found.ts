import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="not-found-container">
      <h1>404</h1>
      <h2>Página no encontrada</h2>
      <p>Lo sentimos, la ruta que buscas no existe o no tienes acceso.</p>
      <a routerLink="/" class="btn-home">Volver al Inicio</a>
    </div>
  `,
  styles: [`
    .not-found-container {
      height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      text-align: center;
      background: #f8fafc;
      color: #334155;
    }
    h1 { font-size: 6rem; margin: 0; color: #003D6B; font-weight: 800; line-height: 1; }
    h2 { font-size: 2rem; margin: 10px 0; }
    p { font-size: 1.1rem; color: #64748b; margin-bottom: 30px; }
    .btn-home {
      padding: 12px 24px;
      background: #005A9C;
      color: white;
      text-decoration: none;
      border-radius: 8px;
      font-weight: 600;
      transition: background 0.2s;
      &:hover { background: #003D6B; }
    }
  `]
})
export class NotFoundComponent {}
