import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div>
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800">Usuarios</h2>
        <button (click)="abrirModal()" class="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium">+ Agregar usuario</button>
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 text-xs text-gray-500 uppercase">
            <tr>
              <th class="px-4 py-3 text-left">Nombre</th>
              <th class="px-4 py-3 text-left">Usuario</th>
              <th class="px-4 py-3 text-left">Rol</th>
              <th class="px-4 py-3 text-left">Estado</th>
              <th class="px-4 py-3 text-left">Registro</th>
              <th class="px-4 py-3 text-left">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            @for (u of usuarios; track u.id) {
              <tr class="hover:bg-gray-50">
                <td class="px-4 py-3 text-sm font-medium">{{ u.nombreCompleto }}</td>
                <td class="px-4 py-3 text-sm text-gray-500">{{ u.nombreUsuario }}</td>
                <td class="px-4 py-3">
                  <span [class]="rolBadge(u.rol)" class="text-xs px-2 py-1 rounded-full font-medium capitalize">{{ rolLabel(u.rol) }}</span>
                </td>
                <td class="px-4 py-3">
                  <span [class]="estadoBadge(u.estadoCuenta)" class="text-xs px-2 py-1 rounded-full font-medium capitalize">{{ u.estadoCuenta }}</span>
                </td>
                <td class="px-4 py-3 text-sm text-gray-500">{{ formatFecha(u.fechaRegistro) }}</td>
                <td class="px-4 py-3">
                  <div class="flex gap-2">
                    <button (click)="editarUsuario(u)" class="text-xs text-blue-600 hover:underline">Editar</button>
                    <button (click)="eliminarUsuario(u.id)" class="text-xs text-red-600 hover:underline">Eliminar</button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      @if (showModal) {
        <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div class="bg-white rounded-2xl w-full max-w-md p-6">
            <h3 class="font-bold text-lg mb-4">{{ editando ? 'Editar usuario' : 'Agregar usuario' }}</h3>
            <div class="space-y-3">
              <div>
                <label class="text-sm font-medium text-gray-700">Nombre completo</label>
                <input [(ngModel)]="form.nombreCompleto" class="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" />
              </div>
              <div>
                <label class="text-sm font-medium text-gray-700">Nombre de usuario</label>
                <input [(ngModel)]="form.nombreUsuario" class="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" />
              </div>
              <div>
                <label class="text-sm font-medium text-gray-700">{{ editando ? 'Nueva contraseña (dejar vacío para no cambiar)' : 'Contraseña' }}</label>
                <input [(ngModel)]="form.password" type="password" class="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" />
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="text-sm font-medium text-gray-700">Rol</label>
                  <select [(ngModel)]="form.rol" class="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400">
                    <option value="admin">Administrador</option>
                    <option value="mesero">Mesero</option>
                    <option value="cocina">Cocina</option>
                  </select>
                </div>
                <div>
                  <label class="text-sm font-medium text-gray-700">Estado</label>
                  <select [(ngModel)]="form.estadoCuenta" class="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400">
                    <option value="activo">Activo</option>
                    <option value="pendiente">Pendiente</option>
                    <option value="inactivo">Inactivo</option>
                  </select>
                </div>
              </div>
            </div>
            <div class="flex gap-3 mt-5">
              <button (click)="guardar()" class="flex-1 bg-amber-500 hover:bg-amber-600 text-white py-2 rounded-lg font-medium">Guardar</button>
              <button (click)="cerrarModal()" class="flex-1 border border-gray-200 py-2 rounded-lg text-gray-600 hover:bg-gray-50">Cancelar</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class UsuariosComponent implements OnInit {
  usuarios: any[] = [];
  showModal = false;
  editando: any = null;
  form: any = { nombreCompleto: '', nombreUsuario: '', password: '', rol: 'mesero', estadoCuenta: 'activo' };

  constructor(private api: ApiService) {}

  ngOnInit() { this.cargar(); }
  cargar() { this.api.getUsuarios().subscribe(u => this.usuarios = u); }

  abrirModal() { this.editando = null; this.form = { nombreCompleto: '', nombreUsuario: '', password: '', rol: 'mesero', estadoCuenta: 'activo' }; this.showModal = true; }

  editarUsuario(u: any) {
    this.editando = u;
    this.form = { nombreCompleto: u.nombreCompleto, nombreUsuario: u.nombreUsuario, password: '', rol: u.rol, estadoCuenta: u.estadoCuenta };
    this.showModal = true;
  }

  cerrarModal() { this.showModal = false; this.editando = null; }

  guardar() {
    const data: any = { ...this.form };
    if (!data.password) delete data.password;
    const obs = this.editando ? this.api.updateUsuario(this.editando.id, data) : this.api.createUsuario(data);
    obs.subscribe(() => { this.cargar(); this.cerrarModal(); });
  }

  eliminarUsuario(id: number) {
    if (confirm('¿Eliminar este usuario?')) this.api.deleteUsuario(id).subscribe(() => this.cargar());
  }

  rolBadge(rol: string): string {
    const map: Record<string, string> = { admin: 'bg-purple-100 text-purple-700', mesero: 'bg-blue-100 text-blue-700', cocina: 'bg-orange-100 text-orange-700' };
    return map[rol] ?? 'bg-gray-100 text-gray-700';
  }

  rolLabel(rol: string): string {
    const map: Record<string, string> = { admin: 'Administrador', mesero: 'Mesero', cocina: 'Cocina' };
    return map[rol] ?? rol;
  }

  estadoBadge(estado: string): string {
    const map: Record<string, string> = { activo: 'bg-green-100 text-green-700', pendiente: 'bg-yellow-100 text-yellow-700', inactivo: 'bg-red-100 text-red-700' };
    return map[estado] ?? 'bg-gray-100 text-gray-700';
  }

  formatFecha(f: string): string {
    return new Date(f).toLocaleDateString('es-MX');
  }
}
