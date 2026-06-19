import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService, Usuario } from '../../services/auth.service';

interface NavItem {
  label: string;
  path: string;
  icon: string;
  roles: string[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <aside class="w-64 bg-gray-900 text-white flex flex-col h-full">
      <div class="p-6 border-b border-gray-700">
        <h1 class="text-xl font-bold text-amber-400">Restaurant Flow</h1>
        <p class="text-xs text-gray-400 mt-1">Sistema de Gestión</p>
      </div>

      <div class="p-4 border-b border-gray-700">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center font-bold text-gray-900">
            {{ usuario?.nombreCompleto?.charAt(0)?.toUpperCase() }}
          </div>
          <div>
            <p class="text-sm font-medium">{{ usuario?.nombreCompleto }}</p>
            <p class="text-xs text-gray-400 capitalize">{{ rolLabel }}</p>
          </div>
        </div>
      </div>

      <nav class="flex-1 p-4 space-y-1">
        @for (item of filteredItems; track item.path) {
          <a
            [routerLink]="item.path"
            routerLinkActive="bg-amber-500 text-gray-900 font-semibold"
            class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
          >
            <span class="text-lg">{{ item.icon }}</span>
            {{ item.label }}
          </a>
        }
      </nav>

      <div class="p-4 border-t border-gray-700">
        <button
          (click)="cerrarSesion()"
          class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:bg-red-700 hover:text-white transition-colors"
        >
          <span>🚪</span> Cerrar sesión
        </button>
      </div>
    </aside>
  `,
})
export class SidebarComponent implements OnInit {
  usuario: Usuario | null = null;

  navItems: NavItem[] = [
    { label: 'Dashboard', path: '/dashboard', icon: '📊', roles: ['admin'] },
    { label: 'Mesas', path: '/mesas', icon: '🪑', roles: ['admin', 'mesero'] },
    { label: 'Pedidos', path: '/pedidos', icon: '📋', roles: ['admin', 'mesero'] },
    { label: 'Cocina', path: '/cocina', icon: '👨‍🍳', roles: ['admin', 'cocina'] },
    { label: 'Menú', path: '/menu', icon: '🍽️', roles: ['admin'] },
    { label: 'Cuentas', path: '/cuentas', icon: '💵', roles: ['admin'] },
    { label: 'Usuarios', path: '/usuarios', icon: '👥', roles: ['admin'] },
  ];

  get filteredItems(): NavItem[] {
    if (!this.usuario) return [];
    return this.navItems.filter(i => i.roles.includes(this.usuario!.rol));
  }

  get rolLabel(): string {
    const labels: Record<string, string> = { admin: 'Administrador', mesero: 'Mesero', cocina: 'Cocina' };
    return labels[this.usuario?.rol ?? ''] ?? '';
  }

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit() {
    this.auth.usuarioActual$.subscribe(u => this.usuario = u);
  }

  cerrarSesion() {
    this.auth.logout().subscribe(() => this.router.navigate(['/login']));
  }
}
