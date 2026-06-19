import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

export interface Usuario {
  id: number;
  nombreCompleto: string;
  nombreUsuario: string;
  rol: 'admin' | 'mesero' | 'cocina';
  estadoCuenta: 'activo' | 'pendiente' | 'inactivo';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private usuarioActual = new BehaviorSubject<Usuario | null>(null);
  usuarioActual$ = this.usuarioActual.asObservable();

  constructor(private http: HttpClient) {}

  login(nombreUsuario: string, password: string): Observable<Usuario> {
    return this.http.post<Usuario>('/api/auth/login', { nombreUsuario, password }, { withCredentials: true }).pipe(
      tap(u => this.usuarioActual.next(u))
    );
  }

  logout(): Observable<any> {
    return this.http.post('/api/auth/logout', {}, { withCredentials: true }).pipe(
      tap(() => this.usuarioActual.next(null))
    );
  }

  getMe(): Observable<Usuario> {
    return this.http.get<Usuario>('/api/auth/me', { withCredentials: true }).pipe(
      tap(u => this.usuarioActual.next(u))
    );
  }

  isLoggedIn(): boolean {
    return this.usuarioActual.value !== null;
  }

  getUsuario(): Usuario | null {
    return this.usuarioActual.value;
  }
}
