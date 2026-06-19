import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div>
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800">Menú</h2>
        <button (click)="abrirModal()" class="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium">+ Agregar platillo</button>
      </div>

      @for (cat of categorias; track cat) {
        <div class="mb-6">
          <h3 class="text-sm font-semibold text-gray-500 uppercase mb-3">{{ catLabel(cat) }}</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            @for (p of platillosPorCategoria(cat); track p.id) {
              <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <div class="flex justify-between items-start mb-2">
                  <h4 class="font-semibold text-gray-800">{{ p.nombre }}</h4>
                  <span class="font-bold text-amber-600">{{ formatMXN(+p.precio) }}</span>
                </div>
                @if (p.descripcion) { <p class="text-xs text-gray-500 mb-2">{{ p.descripcion }}</p> }
                <div class="flex items-center justify-between mt-3">
                  <label class="flex items-center gap-2 cursor-pointer">
                    <div (click)="toggleDisponible(p)" class="relative w-10 h-6 rounded-full transition-colors" [class]="p.disponible ? 'bg-green-400' : 'bg-gray-300'">
                      <div class="absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform" [class]="p.disponible ? 'left-5' : 'left-1'"></div>
                    </div>
                    <span class="text-xs text-gray-500">{{ p.disponible ? 'Disponible' : 'Agotado' }}</span>
                  </label>
                  <div class="flex gap-2">
                    <button (click)="editarPlatillo(p)" class="text-xs text-blue-600 hover:underline">Editar</button>
                    <button (click)="eliminarPlatillo(p.id)" class="text-xs text-red-600 hover:underline">Eliminar</button>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
      }

      @if (showModal) {
        <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div class="bg-white rounded-2xl w-full max-w-md p-6">
            <h3 class="font-bold text-lg mb-4">{{ editando ? 'Editar platillo' : 'Agregar platillo' }}</h3>
            <div class="space-y-3">
              <div>
                <label class="text-sm font-medium text-gray-700">Nombre</label>
                <input [(ngModel)]="form.nombre" class="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" />
              </div>
              <div>
                <label class="text-sm font-medium text-gray-700">Descripción</label>
                <textarea [(ngModel)]="form.descripcion" rows="2" class="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400"></textarea>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="text-sm font-medium text-gray-700">Precio (MXN)</label>
                  <input [(ngModel)]="form.precio" type="number" step="0.01" class="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" />
                </div>
                <div>
                  <label class="text-sm font-medium text-gray-700">Categoría</label>
                  <select [(ngModel)]="form.categoria" class="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400">
                    <option value="entrada">Entrada</option>
                    <option value="fuerte">Plato fuerte</option>
                    <option value="postre">Postre</option>
                    <option value="bebida">Bebida</option>
                  </select>
                </div>
              </div>
              <label class="flex items-center gap-2 cursor-pointer">
                <input [(ngModel)]="form.disponible" type="checkbox" class="rounded" />
                <span class="text-sm text-gray-700">Disponible</span>
              </label>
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
export class MenuComponent implements OnInit {
  platillos: any[] = [];
  showModal = false;
  editando: any = null;
  form: any = { nombre: '', descripcion: '', precio: 0, categoria: 'fuerte', disponible: true };
  categorias = ['entrada', 'fuerte', 'postre', 'bebida'];

  constructor(private api: ApiService) {}

  ngOnInit() { this.cargar(); }
  cargar() { this.api.getPlatillos().subscribe(p => this.platillos = p); }

  platillosPorCategoria(cat: string) { return this.platillos.filter(p => p.categoria === cat); }

  catLabel(cat: string): string {
    const map: Record<string, string> = { entrada: 'Entradas', fuerte: 'Platos fuertes', postre: 'Postres', bebida: 'Bebidas' };
    return map[cat] ?? cat;
  }

  formatMXN(val: number): string {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(val);
  }

  abrirModal() { this.editando = null; this.form = { nombre: '', descripcion: '', precio: 0, categoria: 'fuerte', disponible: true }; this.showModal = true; }

  editarPlatillo(p: any) {
    this.editando = p;
    this.form = { nombre: p.nombre, descripcion: p.descripcion ?? '', precio: +p.precio, categoria: p.categoria, disponible: p.disponible };
    this.showModal = true;
  }

  cerrarModal() { this.showModal = false; this.editando = null; }

  guardar() {
    const data = { ...this.form, precio: String(+this.form.precio) };
    const obs = this.editando ? this.api.updatePlatillo(this.editando.id, data) : this.api.createPlatillo(data);
    obs.subscribe(() => { this.cargar(); this.cerrarModal(); });
  }

  toggleDisponible(p: any) {
    this.api.updatePlatillo(p.id, { disponible: !p.disponible }).subscribe(() => this.cargar());
  }

  eliminarPlatillo(id: number) {
    if (confirm('¿Eliminar este platillo?')) this.api.deletePlatillo(id).subscribe(() => this.cargar());
  }
}
