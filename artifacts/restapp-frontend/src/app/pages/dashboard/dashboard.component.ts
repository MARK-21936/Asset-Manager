import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div>
      <h2 class="text-2xl font-bold text-gray-800 mb-6">Dashboard</h2>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <p class="text-sm text-gray-500 mb-1">Ventas Hoy</p>
          <p class="text-2xl font-bold text-green-600">{{ formatMXN(resumen?.ventasHoy) }}</p>
        </div>
        <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <p class="text-sm text-gray-500 mb-1">Pedidos Hoy</p>
          <p class="text-2xl font-bold text-blue-600">{{ resumen?.pedidosHoy ?? 0 }}</p>
        </div>
        <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <p class="text-sm text-gray-500 mb-1">Mesas Ocupadas</p>
          <p class="text-2xl font-bold text-amber-600">{{ resumen?.mesasOcupadas ?? 0 }} / {{ resumen?.mesasTotales ?? 0 }}</p>
        </div>
        <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <p class="text-sm text-gray-500 mb-1">Ticket Promedio</p>
          <p class="text-2xl font-bold text-purple-600">{{ formatMXN(resumen?.ticketPromedio) }}</p>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-gray-100">
        <div class="p-4 border-b border-gray-100">
          <h3 class="font-semibold text-gray-800">Pedidos Activos</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50 text-xs text-gray-500 uppercase">
              <tr>
                <th class="px-4 py-3 text-left">#</th>
                <th class="px-4 py-3 text-left">Mesa</th>
                <th class="px-4 py-3 text-left">Mesero</th>
                <th class="px-4 py-3 text-left">Estado</th>
                <th class="px-4 py-3 text-left">Tiempo</th>
                <th class="px-4 py-3 text-left">Platillos</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              @for (p of pedidosActivos; track p.id) {
                <tr class="hover:bg-gray-50">
                  <td class="px-4 py-3 text-sm font-medium">{{ p.id }}</td>
                  <td class="px-4 py-3 text-sm">{{ p.idMesa }}</td>
                  <td class="px-4 py-3 text-sm">{{ p.nombreMesero }}</td>
                  <td class="px-4 py-3">
                    <span [class]="estadoBadge(p.estado)" class="px-2 py-1 rounded-full text-xs font-medium">
                      {{ estadoLabel(p.estado) }}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-sm">{{ tiempoTranscurrido(p.horaApertura) }}</td>
                  <td class="px-4 py-3 text-sm">{{ p.numPlatillos }}</td>
                </tr>
              }
              @empty {
                <tr><td colspan="6" class="px-4 py-8 text-center text-gray-400">No hay pedidos activos</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  resumen: any = null;
  pedidosActivos: any[] = [];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getDashboardResumen().subscribe(r => this.resumen = r);
    this.api.getDashboardPedidosActivos().subscribe(p => this.pedidosActivos = p);
  }

  formatMXN(val: number | undefined): string {
    if (val == null) return '$0.00';
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(val);
  }

  estadoBadge(estado: string): string {
    const map: Record<string, string> = {
      pendiente: 'bg-yellow-100 text-yellow-700',
      en_cocina: 'bg-blue-100 text-blue-700',
      listo: 'bg-green-100 text-green-700',
    };
    return map[estado] ?? 'bg-gray-100 text-gray-700';
  }

  estadoLabel(estado: string): string {
    const map: Record<string, string> = { pendiente: 'Pendiente', en_cocina: 'En cocina', listo: 'Listo' };
    return map[estado] ?? estado;
  }

  tiempoTranscurrido(hora: string): string {
    const mins = Math.floor((Date.now() - new Date(hora).getTime()) / 60000);
    return `${mins} min`;
  }
}
