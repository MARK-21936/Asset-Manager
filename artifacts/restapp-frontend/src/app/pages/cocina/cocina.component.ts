import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-cocina',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div>
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800">Vista de Cocina</h2>
        <button (click)="cargar()" class="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
          🔄 Actualizar
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div class="flex items-center gap-2 mb-3">
            <div class="w-3 h-3 rounded-full bg-yellow-400"></div>
            <h3 class="font-semibold text-gray-700">Nuevos ({{ nuevos.length }})</h3>
          </div>
          <div class="space-y-3">
            @for (p of nuevos; track p.id) {
              <div class="bg-yellow-50 rounded-xl p-4 border border-yellow-200 shadow-sm">
                <div class="flex justify-between items-center mb-3">
                  <div>
                    <span class="font-bold text-gray-800 text-lg">Mesa {{ p.idMesa }}</span>
                    <span class="ml-2 text-sm text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded-full">{{ tiempoTranscurrido(p.horaApertura) }}</span>
                  </div>
                  <span class="text-xs text-gray-400">#{{ p.id }}</span>
                </div>
                <div class="space-y-1 mb-3">
                  @for (d of p.detalles; track d.id) {
                    <div class="text-sm text-gray-700">
                      <span class="font-medium">{{ d.cantidad }}x</span> {{ platilloNombre(d.idPlatillo) }}
                      @if (d.notasEspeciales) { <span class="text-xs text-gray-400 ml-1">({{ d.notasEspeciales }})</span> }
                    </div>
                  }
                </div>
                <button (click)="cambiarEstado(p.id, 'en_cocina')" class="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg text-sm font-medium transition-colors">
                  En preparación
                </button>
              </div>
            }
            @empty { <p class="text-gray-400 text-sm py-4 text-center">Sin pedidos nuevos</p> }
          </div>
        </div>

        <div>
          <div class="flex items-center gap-2 mb-3">
            <div class="w-3 h-3 rounded-full bg-blue-500"></div>
            <h3 class="font-semibold text-gray-700">En preparación ({{ enCocina.length }})</h3>
          </div>
          <div class="space-y-3">
            @for (p of enCocina; track p.id) {
              <div class="bg-blue-50 rounded-xl p-4 border border-blue-200 shadow-sm">
                <div class="flex justify-between items-center mb-3">
                  <div>
                    <span class="font-bold text-gray-800 text-lg">Mesa {{ p.idMesa }}</span>
                    <span class="ml-2 text-sm text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">{{ tiempoTranscurrido(p.horaApertura) }}</span>
                  </div>
                  <span class="text-xs text-gray-400">#{{ p.id }}</span>
                </div>
                <div class="space-y-1 mb-3">
                  @for (d of p.detalles; track d.id) {
                    <div class="text-sm text-gray-700">
                      <span class="font-medium">{{ d.cantidad }}x</span> {{ platilloNombre(d.idPlatillo) }}
                      @if (d.notasEspeciales) { <span class="text-xs text-gray-400 ml-1">({{ d.notasEspeciales }})</span> }
                    </div>
                  }
                </div>
                <button (click)="cambiarEstado(p.id, 'listo')" class="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg text-sm font-medium transition-colors">
                  ✓ Listo
                </button>
              </div>
            }
            @empty { <p class="text-gray-400 text-sm py-4 text-center">Sin pedidos en preparación</p> }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class CocinaComponent implements OnInit, OnDestroy {
  pedidos: any[] = [];
  platillos: any[] = [];
  private interval: any;

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getPlatillos().subscribe(p => this.platillos = p);
    this.cargar();
    this.interval = setInterval(() => this.cargar(), 15000);
  }

  ngOnDestroy() { clearInterval(this.interval); }

  cargar() {
    this.api.getPedidos().subscribe(async (pedidos) => {
      const activos = pedidos.filter(p => p.estado !== 'listo');
      const conDetalles = await Promise.all(
        activos.map(p => new Promise<any>(resolve => {
          this.api.getDetalles(p.id).subscribe(d => resolve({ ...p, detalles: d }));
        }))
      );
      this.pedidos = conDetalles;
    });
  }

  get nuevos() { return this.pedidos.filter(p => p.estado === 'pendiente'); }
  get enCocina() { return this.pedidos.filter(p => p.estado === 'en_cocina'); }

  platilloNombre(id: number): string {
    return this.platillos.find(p => p.id === id)?.nombre ?? 'Desconocido';
  }

  cambiarEstado(id: number, estado: string) {
    this.api.updatePedido(id, { estado }).subscribe(() => this.cargar());
  }

  tiempoTranscurrido(hora: string): string {
    return `${Math.floor((Date.now() - new Date(hora).getTime()) / 60000)} min`;
  }
}
