import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-cuentas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div>
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800">Cuentas del día</h2>
        <button (click)="showModal = true; cargarPedidosListos()" class="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium">+ Generar cuenta</button>
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 text-xs text-gray-500 uppercase">
            <tr>
              <th class="px-4 py-3 text-left">Folio</th>
              <th class="px-4 py-3 text-left">Pedido</th>
              <th class="px-4 py-3 text-left">Hora</th>
              <th class="px-4 py-3 text-left">Subtotal</th>
              <th class="px-4 py-3 text-left">IVA</th>
              <th class="px-4 py-3 text-left">Propina</th>
              <th class="px-4 py-3 text-left">Total</th>
              <th class="px-4 py-3 text-left">Pago</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            @for (c of cuentas; track c.folio) {
              <tr class="hover:bg-gray-50">
                <td class="px-4 py-3 text-sm font-medium">#{{ c.folio }}</td>
                <td class="px-4 py-3 text-sm">Pedido #{{ c.idPedido }}</td>
                <td class="px-4 py-3 text-sm">{{ c.hora }}</td>
                <td class="px-4 py-3 text-sm">{{ formatMXN(+c.subtotal) }}</td>
                <td class="px-4 py-3 text-sm">{{ formatMXN(+c.iva) }}</td>
                <td class="px-4 py-3 text-sm">{{ formatMXN(+c.propinasugerida) }}</td>
                <td class="px-4 py-3 text-sm font-bold text-green-600">{{ formatMXN(+c.total) }}</td>
                <td class="px-4 py-3">
                  <span [class]="c.metodoPago === 'efectivo' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'" class="text-xs px-2 py-1 rounded-full font-medium capitalize">
                    {{ c.metodoPago }}
                  </span>
                </td>
              </tr>
            }
            @empty {
              <tr><td colspan="8" class="px-4 py-8 text-center text-gray-400">No hay cuentas registradas hoy</td></tr>
            }
          </tbody>
        </table>
      </div>

      @if (showModal) {
        <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div class="bg-white rounded-2xl w-full max-w-md p-6">
            <h3 class="font-bold text-lg mb-4">Generar cuenta</h3>
            <div class="space-y-3">
              <div>
                <label class="text-sm font-medium text-gray-700">Pedido listo</label>
                <select [(ngModel)]="form.idPedido" (change)="calcularPrevio()" class="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400">
                  <option value="">Seleccionar pedido...</option>
                  @for (p of pedidosListos; track p.id) {
                    <option [value]="p.id">Pedido #{{ p.id }} — Mesa {{ p.idMesa }}</option>
                  }
                </select>
              </div>
              @if (previo) {
                <div class="bg-gray-50 rounded-lg p-3 text-sm space-y-1">
                  <div class="flex justify-between"><span class="text-gray-500">Subtotal</span><span>{{ formatMXN(previo.subtotal) }}</span></div>
                  <div class="flex justify-between"><span class="text-gray-500">IVA (16%)</span><span>{{ formatMXN(previo.iva) }}</span></div>
                  <div class="flex justify-between"><span class="text-gray-500">Propina sugerida (10%)</span><span>{{ formatMXN(previo.propina) }}</span></div>
                  <div class="flex justify-between font-bold text-base border-t pt-1"><span>Total</span><span class="text-green-600">{{ formatMXN(previo.total) }}</span></div>
                </div>
              }
              <div>
                <label class="text-sm font-medium text-gray-700">Método de pago</label>
                <select [(ngModel)]="form.metodoPago" class="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400">
                  <option value="efectivo">Efectivo</option>
                  <option value="tarjeta">Tarjeta</option>
                </select>
              </div>
              <div>
                <label class="text-sm font-medium text-gray-700">Número de comensales</label>
                <input [(ngModel)]="form.divisionComensales" type="number" min="1" class="w-full mt-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400" />
              </div>
            </div>
            <div class="flex gap-3 mt-5">
              <button (click)="generarCuenta()" class="flex-1 bg-amber-500 hover:bg-amber-600 text-white py-2 rounded-lg font-medium">Generar</button>
              <button (click)="showModal = false" class="flex-1 border border-gray-200 py-2 rounded-lg text-gray-600 hover:bg-gray-50">Cancelar</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class CuentasComponent implements OnInit {
  cuentas: any[] = [];
  pedidosListos: any[] = [];
  showModal = false;
  form: any = { idPedido: '', metodoPago: 'efectivo', divisionComensales: 1 };
  previo: any = null;

  constructor(private api: ApiService) {}

  ngOnInit() { this.cargar(); }
  cargar() { this.api.getCuentas().subscribe(c => this.cuentas = c); }

  cargarPedidosListos() {
    this.api.getPedidos('listo').subscribe(p => this.pedidosListos = p);
    this.form = { idPedido: '', metodoPago: 'efectivo', divisionComensales: 1 };
    this.previo = null;
  }

  calcularPrevio() {
    if (!this.form.idPedido) { this.previo = null; return; }
    this.api.getDetalles(+this.form.idPedido).subscribe(detalles => {
      const subtotal = detalles.reduce((acc: number, d: any) => acc + +d.precioUnitario * d.cantidad, 0);
      this.previo = { subtotal, iva: subtotal * 0.16, propina: subtotal * 0.1, total: subtotal * 1.16 };
    });
  }

  generarCuenta() {
    if (!this.form.idPedido) return;
    this.api.createCuenta({ ...this.form, idPedido: +this.form.idPedido }).subscribe(() => {
      this.showModal = false;
      this.cargar();
    });
  }

  formatMXN(val: number): string {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(val);
  }
}
