import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-mesas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div>
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800">Mesas</h2>
        <button (click)="abrirModal()" class="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          + Agregar mesa
        </button>
      </div>

      @for (zona of zonas; track zona) {
        <div class="mb-6">
          <h3 class="text-sm font-semibold text-gray-500 uppercase mb-3">{{ zona }}</h3>
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            @for (mesa of mesasPorZona(zona); track mesa.id) {
              <div [class]="mesaCard(mesa.estado)" class="rounded-xl p-4 shadow-sm border-2 cursor-pointer transition-all">
                <div class="flex justify-between items-start mb-2">
                  <span class="font-bold text-lg">{{ mesa.id }}</span>
                  <span [class]="estadoBadge(mesa.estado)" class="text-xs px-2 py-0.5 rounded-full font-medium">{{ estadoLabel(mesa.estado) }}</span>
                </div>
                <p class="text-sm text-gray-500">Capacidad: {{ mesa.capacidad }}</p>
                <div class="flex gap-2 mt-3">
                  <button (click)="editarMesa(mesa)" class="text-xs bg-white border border-gray-200 px-2 py-1 rounded hover:bg-gray-50 flex-1">Editar</button>
                  <button (click)="eliminarMesa(mesa.id)" class="text-xs bg-white border border-red-200 text-red-600 px-2 py-1 rounded hover:bg-red-50">Eliminar</button>
                </div>
              </div>
            }
          </div>
        </div>
      }

      @if (showModal) {
        <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div class="bg-white rounded-2xl w-full max-w-md p-6">
            <h3 class="font-bold text-lg mb-4">{{ editando ? 'Editar mesa' : 'Agregar mesa' }}</h3>
            <div class="space-y-3">
              @if (!editando) {
                <div>
                  <label class="text-sm font-medium text-gray-700">ID de Mesa</label>
                  <input [(ngModel)]="form.id" class="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" placeholder="Ej: M4, T3, VIP2" />
                </div>
              }
              <div>
                <label class="text-sm font-medium text-gray-700">Zona</label>
                <input [(ngModel)]="form.zona" class="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" placeholder="Salón, Terraza, VIP..." />
              </div>
              <div>
                <label class="text-sm font-medium text-gray-700">Capacidad</label>
                <input [(ngModel)]="form.capacidad" type="number" class="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" />
              </div>
              <div>
                <label class="text-sm font-medium text-gray-700">Estado</label>
                <select [(ngModel)]="form.estado" class="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400">
                  <option value="libre">Libre</option>
                  <option value="ocupada">Ocupada</option>
                  <option value="en_espera">En espera</option>
                </select>
              </div>
            </div>
            <div class="flex gap-3 mt-6">
              <button (click)="guardar()" class="flex-1 bg-amber-500 hover:bg-amber-600 text-white py-2 rounded-lg font-medium transition-colors">Guardar</button>
              <button (click)="cerrarModal()" class="flex-1 border border-gray-200 py-2 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class MesasComponent implements OnInit {
  mesas: any[] = [];
  showModal = false;
  editando: any = null;
  form: any = { id: '', zona: '', capacidad: 4, estado: 'libre' };

  constructor(private api: ApiService) {}

  ngOnInit() { this.cargar(); }

  cargar() { this.api.getMesas().subscribe(m => this.mesas = m); }

  get zonas(): string[] {
    return [...new Set(this.mesas.map(m => m.zona))];
  }

  mesasPorZona(zona: string) { return this.mesas.filter(m => m.zona === zona); }

  mesaCard(estado: string): string {
    const map: Record<string, string> = {
      libre: 'bg-green-50 border-green-300',
      ocupada: 'bg-yellow-50 border-yellow-300',
      en_espera: 'bg-red-50 border-red-300',
    };
    return map[estado] ?? 'bg-gray-50 border-gray-200';
  }

  estadoBadge(estado: string): string {
    const map: Record<string, string> = {
      libre: 'bg-green-100 text-green-700',
      ocupada: 'bg-yellow-100 text-yellow-700',
      en_espera: 'bg-red-100 text-red-700',
    };
    return map[estado] ?? 'bg-gray-100 text-gray-700';
  }

  estadoLabel(estado: string): string {
    const map: Record<string, string> = { libre: 'Libre', ocupada: 'Ocupada', en_espera: 'En espera' };
    return map[estado] ?? estado;
  }

  abrirModal() { this.editando = null; this.form = { id: '', zona: '', capacidad: 4, estado: 'libre' }; this.showModal = true; }

  editarMesa(mesa: any) {
    this.editando = mesa;
    this.form = { id: mesa.id, zona: mesa.zona, capacidad: mesa.capacidad, estado: mesa.estado };
    this.showModal = true;
  }

  cerrarModal() { this.showModal = false; this.editando = null; }

  guardar() {
    const obs = this.editando
      ? this.api.updateMesa(this.editando.id, { zona: this.form.zona, capacidad: this.form.capacidad, estado: this.form.estado })
      : this.api.createMesa(this.form);
    obs.subscribe(() => { this.cargar(); this.cerrarModal(); });
  }

  eliminarMesa(id: string) {
    if (confirm('¿Eliminar esta mesa?')) {
      this.api.deleteMesa(id).subscribe(() => this.cargar());
    }
  }
}
