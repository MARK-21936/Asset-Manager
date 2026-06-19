import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div class="text-center mb-8">
          <div class="text-5xl mb-3">🍽️</div>
          <h1 class="text-2xl font-bold text-gray-900">Restaurant Flow Manager</h1>
          <p class="text-gray-500 mt-1 text-sm">Inicia sesión para continuar</p>
        </div>

        <form (ngSubmit)="login()" #loginForm="ngForm">
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-1">Usuario</label>
            <input
              [(ngModel)]="nombreUsuario"
              name="usuario"
              type="text"
              required
              placeholder="Nombre de usuario"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
            />
          </div>

          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
            <input
              [(ngModel)]="password"
              name="password"
              type="password"
              required
              placeholder="Contraseña"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
            />
          </div>

          @if (error) {
            <div class="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{{ error }}</div>
          }

          <button
            type="submit"
            [disabled]="loading"
            class="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition-colors"
          >
            {{ loading ? 'Iniciando sesión...' : 'Iniciar sesión' }}
          </button>
        </form>

        <p class="text-center text-xs text-gray-400 mt-6">Contraseña de prueba: <strong>password</strong></p>
      </div>
    </div>
  `,
})
export class LoginComponent {
  nombreUsuario = '';
  password = '';
  loading = false;
  error = '';

  constructor(private auth: AuthService, private router: Router) {}

  login() {
    this.loading = true;
    this.error = '';
    this.auth.login(this.nombreUsuario, this.password).subscribe({
      next: () => this.router.navigate(['/']),
      error: (e) => {
        this.error = e.error?.error ?? 'Error al iniciar sesión';
        this.loading = false;
      },
    });
  }
}
