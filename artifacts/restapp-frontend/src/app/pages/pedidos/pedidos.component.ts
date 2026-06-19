import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div>
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800">Pedidos</h2>
        <button (click)="abrirNuevoPedido()" class="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          + Nuevo pedido
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h3 class="font-semibold text-gray-700 mb-3">En curso</h3>
          <div class="space-y-3">
            @for (p of pedidosEnCurso; track p.id) {
              <div (click)="seleccionarPedido(p)" class="bg-white rounded-xl p-4 shadow-sm border border-gray-100 cursor-pointer hover:border-amber-300 transition-colors" [class.border-amber-400]="pedidoSeleccionado?.id === p.id">
                <div class="flex justify-between items-center">
                  <div>
                    <span class="font-bold text-gray-800">Mesa {{ p.idMesa }}</span>
                    <span class="ml-2 text-xs text-gray-500">{{ tiempoTranscurrido(p.horaApertura) }}</span>
                  </div>
                  <span [class]="estadoBadge(p.estado)" class="text-xs px-2 py-1 rounded-full font-medium">{{ estadoLabel(p.estado) }}</span>
                </div>
                @if (p.notas) { <p class="text-xs text-gray-500 mt-1">{{ p.notas }}</p> }
              </div>
            }
            @empty { <p class="text-gray-400 text-sm">No hay pedidos en curso</p> }
          </div>
        </div>

        <div>
          <h3 class="font-semibold text-gray-700 mb-3">Listos para cobrar</h3>
          <div class="space-y-3">
            @for (p of pedidosListos; track p.id) {
              <div (click)="seleccionarPedido(p)" class="bg-green-50 rounded-xl p-4 shadow-sm border border-green-200 cursor-pointer hover:border-green-400 transition-colors">
                <div class="flex justify-between items-center">
                  <span class="font-bold text-gray-800">Mesa {{ p.idMesa }}</span>
                  <span class="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">Listo</span>
                </div>
              </div>
            }
            @empty { <p class="text-gray-400 text-sm">No hay pedidos listos</p> }
          </div>
        </div>
      </div>

      @if (pedidoSeleccionado) {
        <div class="fixed inset-0 bg-black/50 flex items-end lg:items-center justify-center z-50 p-4">
          <div class="bg-white rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto">
            <div class="p-5 border-b border-gray-100 flex justify-between items-center">
              <h3 class="font-bold text-lg">Mesa {{ pedidoSeleccionado.idMesa }} — Pedido #{{ pedidoSeleccionado.id }}</h3>
              <button (click)="pedidoSeleccionado = null" class="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
            </div>
            <div class="p-5">
              <h4 class="font-medium text-gray-700 mb-3">Platillos</h4>
              <div class="space-y-2 mb-4">
                @for (d of detallesPedido; track d.id) {
                  <div class="flex justify-between items-center text-sm">
                    <span>{{ d.cantidad }}x {{ platilloNombre(d.idPlatillo) }}</span>
                    <div class="flex items-center gap-2">
                      <span class="text-gray-500">{{ formatMXN(+d.precioUnitario * d.cantidad) }}</span>
                      <button (click)="eliminarDetalle(d.id)" class="text-red-400 hover:text-red-600 text-xs">✕</button>
                    </div>
                  </div>
                }
                @empty { <p class="text-gray-400 text-sm">Sin platillos</p> }
              </div>

              <div class="border-t border-gray-100 pt-4 mb-4">
                <h4 class="font-medium text-gray-700 mb-2">Agregar platillo</h4>
                <div class="flex gap-2">
                  <select [(ngModel)]="nuevoPlatilloId" class="flex-1 px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400">
                    <option value="">Seleccionar...</option>
                    @for (p of platillos; track p.id) {
                      @if (p.disponible) {
                        <option [value]="p.id">{{ p.nombre }} - {{ formatMXN(+p.precio) }}</option>
                      }
                    }
                  </select>
                  <input [(ngModel)]="nuevaCantidad" type="number" min="1" class="w-16 px-2 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
                  <button (click)="agregarDetalle()" class="bg-amber-500 hover:bg-amber-600 text-white px-3 py-2 rounded-lg text-sm">+</button>
                </div>
              </div>

              <div class="flex gap-2">
                @if (pedidoSeleccionado.estado === 'pendiente') {
                  <button (click)="cambiarEstado('en_cocina')" class="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg text-sm font-medium">Enviar a cocina</button>
                }
                @if (pedidoSeleccionado.estado === 'en_cocina') {
                  <button (click)="cambiarEstado('listo')" class="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg text-sm font-medium">Marcar listo</button>
                }
                <button (click)="eliminarPedido()" class="bg-red-100 hover:bg-red-200 text-red-700 px-4 py-2 rounded-lg text-sm font-medium">Eliminar</button>
              </div>
            </div>
          </div>
        </div>
      }

      @if (showNuevoPedido) {
        <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div class="bg-white rounded-2xl w-full max-w-md p-6">
            <h3 class="font-bold text-lg mb-4">Nuevo pedido</h3>
            <div class="space-y-3">
              <div>
                <label class="text-sm font-medium text-gray-700">Mesa</label>
                <select [(ngModel)]="nuevoPedidoMesa" class="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400">
                  <option value="">Seleccionar mesa...</option>
                  @for (m of mesasLibres; track m.id) {
                    <option [value]="m.id">{{ m.id }} — {{ m.zona }}</option>
                  }
                </select>
              </div>
              <div>
                <label class="text-sm font-medium text-gray-700">Notas</label>
                <textarea [(ngModel)]="nuevoPedidoNotas" class="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" rows="2" placeholder="Notas del pedido..."></textarea>
              </div>
            </div>
            <div class="flex gap-3 mt-5">
              <button (click)="crearPedido()" class="flex-1 bg-amber-500 hover:bg-amber-600 text-white py-2 rounded-lg font-medium">Crear</button>
              <button (click)="showNuevoPedido = false" class="flex-1 border border-gray-200 py-2 rounded-lg text-gray-600 hover:bg-gray-50">Cancelar</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class PedidosComponent implements OnInit {
  pedidos: any[] = [];
  platillos: any[] = [];
  mesas: any[] = [];
  pedidoSeleccionado: any = null;
  detallesPedido: any[] = [];
  nuevoPlatilloId = '';
  nuevaCantidad = 1;
  showNuevoPedido = false;
  nuevoPedidoMesa = '';
  nuevoPedidoNotas = '';

  constructor(private api: ApiService, private auth: AuthService) {}

  ngOnInit() {
    this.cargar();
    this.api.getPlatillos().subscribe(p => this.platillos = p);
    this.api.getMesas().subscribe(m => this.mesas = m);
  }

  cargar() { this.api.getPedidos().subscribe(p => this.pedidos = p); }

  get pedidosEnCurso() { return this.pedidos.filter(p => p.estado !== 'listo'); }
  get pedidosListos() { return this.pedidos.filter(p => p.estado === 'listo'); }
  get mesasLibres() { return this.mesas.filter(m => m.estado === 'libre'); }

  seleccionarPedido(pedido: any) {
    this.pedidoSeleccionado = pedido;
    this.api.getDetalles(pedido.id).subscribe(d => this.detallesPedido = d);
  }

  platilloNombre(id: number): string {
    return this.platillos.find(p => p.id === id)?.nombre ?? 'Desconocido';
  }

  agregarDetalle() {
    if (!this.nuevoPlatilloId || !this.pedidoSeleccionado) return;
    this.api.createDetalle(this.pedidoSeleccionado.id, { idPlatillo: +this.nuevoPlatilloId, cantidad: this.nuevaCantidad }).subscribe(() => {
      this.nuevoPlatilloId = '';
      this.nuevaCantidad = 1;
      this.api.getDetalles(this.pedidoSeleccionado.id).subscribe(d => this.detallesPedido = d);
    });
  }

  eliminarDetalle(id: number) {
    this.api.deleteDetalle(this.pedidoSeleccionado.id, id).subscribe(() => {
      this.api.getDetalles(this.pedidoSeleccionado.id).subscribe(d => this.detallesPedido = d);
    });
  }

  cambiarEstado(estado: string) {
    this.api.updatePedido(this.pedidoSeleccionado.id, { estado }).subscribe(() => {
      this.pedidoSeleccionado = null;
      this.cargar();
    });
  }

  eliminarPedido() {
    if (confirm('¿Eliminar este pedido?')) {
      this.api.deletePedido(this.pedidoSeleccionado.id).subscribe(() => {
        this.pedidoSeleccionado = null;
        this.cargar();
      });
    }
  }

  abrirNuevoPedido() { this.showNuevoPedido = true; this.nuevoPedidoMesa = ''; this.nuevoPedidoNotas = ''; }

  crearPedido() {
    const user = this.auth.getUsuario();
    if (!this.nuevoPedidoMesa || !user) return;
    this.api.createPedido({ idMesa: this.nuevoPedidoMesa, idMesero: user.id, notas: this.nuevoPedidoNotas || null }).subscribe(() => {
      this.showNuevoPedido = false;
      this.cargar();
      this.api.getMesas().subscribe(m => this.mesas = m);
    });
  }

  formatMXN(val: number): string {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(val);
  }

  estadoBadge(estado: string): string {
    const map: Record<string, string> = { pendiente: 'bg-yellow-100 text-yellow-700', en_cocina: 'bg-blue-100 text-blue-700', listo: 'bg-green-100 text-green-700' };
    return map[estado] ?? 'bg-gray-100 text-gray-700';
  }

  estadoLabel(estado: string): string {
    const map: Record<string, string> = { pendiente: 'Pendiente', en_cocina: 'En cocina', listo: 'Listo' };
    return map[estado] ?? estado;
  }

  tiempoTranscurrido(hora: string): string {
    return `${Math.floor((Date.now() - new Date(hora).getTime()) / 60000)} min`;
  }
}
