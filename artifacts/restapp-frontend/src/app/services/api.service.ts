import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private opts = { withCredentials: true };

  constructor(private http: HttpClient) {}

  // Mesas
  getMesas(): Observable<any[]> { return this.http.get<any[]>('/api/mesas', this.opts); }
  createMesa(data: any): Observable<any> { return this.http.post('/api/mesas', data, this.opts); }
  updateMesa(id: string, data: any): Observable<any> { return this.http.patch(`/api/mesas/${id}`, data, this.opts); }
  deleteMesa(id: string): Observable<any> { return this.http.delete(`/api/mesas/${id}`, this.opts); }

  // Platillos
  getPlatillos(): Observable<any[]> { return this.http.get<any[]>('/api/platillos', this.opts); }
  createPlatillo(data: any): Observable<any> { return this.http.post('/api/platillos', data, this.opts); }
  updatePlatillo(id: number, data: any): Observable<any> { return this.http.patch(`/api/platillos/${id}`, data, this.opts); }
  deletePlatillo(id: number): Observable<any> { return this.http.delete(`/api/platillos/${id}`, this.opts); }

  // Pedidos
  getPedidos(estado?: string): Observable<any[]> {
    const params = estado ? { params: new HttpParams().set('estado', estado) } : {};
    return this.http.get<any[]>('/api/pedidos', { ...this.opts, ...params });
  }
  getPedido(id: number): Observable<any> { return this.http.get<any>(`/api/pedidos/${id}`, this.opts); }
  createPedido(data: any): Observable<any> { return this.http.post('/api/pedidos', data, this.opts); }
  updatePedido(id: number, data: any): Observable<any> { return this.http.patch(`/api/pedidos/${id}`, data, this.opts); }
  deletePedido(id: number): Observable<any> { return this.http.delete(`/api/pedidos/${id}`, this.opts); }

  // Detalles
  getDetalles(idPedido: number): Observable<any[]> { return this.http.get<any[]>(`/api/pedidos/${idPedido}/detalles`, this.opts); }
  createDetalle(idPedido: number, data: any): Observable<any> { return this.http.post(`/api/pedidos/${idPedido}/detalles`, data, this.opts); }
  deleteDetalle(idPedido: number, detalleId: number): Observable<any> { return this.http.delete(`/api/pedidos/${idPedido}/detalles/${detalleId}`, this.opts); }

  // Cuentas
  getCuentas(): Observable<any[]> { return this.http.get<any[]>('/api/cuentas', this.opts); }
  createCuenta(data: any): Observable<any> { return this.http.post('/api/cuentas', data, this.opts); }
  getCuenta(folio: number): Observable<any> { return this.http.get<any>(`/api/cuentas/${folio}`, this.opts); }

  // Usuarios
  getUsuarios(): Observable<any[]> { return this.http.get<any[]>('/api/usuarios', this.opts); }
  createUsuario(data: any): Observable<any> { return this.http.post('/api/usuarios', data, this.opts); }
  updateUsuario(id: number, data: any): Observable<any> { return this.http.patch(`/api/usuarios/${id}`, data, this.opts); }
  deleteUsuario(id: number): Observable<any> { return this.http.delete(`/api/usuarios/${id}`, this.opts); }

  // Dashboard
  getDashboardResumen(): Observable<any> { return this.http.get<any>('/api/dashboard/resumen', this.opts); }
  getDashboardPedidosActivos(): Observable<any[]> { return this.http.get<any[]>('/api/dashboard/pedidos-activos', this.opts); }
}
