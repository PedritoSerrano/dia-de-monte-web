import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Usuario } from '../models/usuario';

export interface Registro {
  name: string;
  apellidos: string;
  telefono: string;
  email: string;
  password: string;
  password_confirmation: string;
  role: 'cazador' | 'propietario';
  nombre_comercial: string;
  acepta_condiciones: boolean;
  no_rellenar: string;
}

interface Sesion {
  token: string;
  user: Usuario;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;
  /** En el servidor no hay sesión: las páginas públicas se escriben como las ve quien no ha entrado. */
  private almacen = isPlatformBrowser(inject(PLATFORM_ID)) ? localStorage : null;

  login(email: string, password: string): Observable<Sesion> {
    return this.http.post<Sesion>(`${this.apiUrl}/login`, { email, password }).pipe(tap((s) => this.abrir(s)));
  }

  registrar(datos: Registro): Observable<Sesion> {
    return this.http.post<Sesion>(`${this.apiUrl}/register`, datos).pipe(tap((s) => this.abrir(s)));
  }

  pedirEnlace(email: string): Observable<{ status: string }> {
    return this.http.post<{ status: string }>(`${this.apiUrl}/forgot-password`, { email });
  }

  cambiarClave(datos: { token: string; email: string; password: string; password_confirmation: string }): Observable<{ status: string }> {
    return this.http.post<{ status: string }>(`${this.apiUrl}/reset-password`, datos);
  }

  guardarPerfil(datos: { nombre: string; apellidos: string; telefono: string; nombre_comercial?: string; whatsapp?: string }): Observable<Usuario> {
    return this.http.patch<Usuario>(`${this.apiUrl}/mi-perfil`, datos)
      .pipe(tap((user) => localStorage.setItem('user', JSON.stringify(user))));
  }

  borrarCuenta(password: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/mi-perfil`, { body: { password } }).pipe(tap(() => this.clearLocalSession()));
  }

  logout(): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/logout`, {}).pipe(tap(() => this.clearLocalSession()));
  }

  token(): string | null {
    return this.almacen?.getItem('token') ?? null;
  }

  getUser(): Usuario | null {
    const user = this.almacen?.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  isAuthenticated(): boolean {
    return !!this.token() && !!this.getUser();
  }

  isAdmin(): boolean {
    return this.getUser()?.role === 'admin';
  }

  /** Tiene panel: administra la plataforma o gestiona fincas. La API lo vuelve a comprobar en cada petición. */
  esOrganizador(): boolean {
    const user = this.getUser();
    return user?.role === 'admin' || user?.role === 'propietario' || (user?.fincas_count ?? 0) > 0;
  }

  /** Adónde ir después de entrar. Solo rutas de esta web: "volver" llega en la dirección y podría venir manipulado. */
  destino(volver?: string | null): string {
    if (volver && /^\/(?![/\\])/.test(volver)) return volver;
    return this.esOrganizador() ? '/dashboard' : '/mis-reservas';
  }

  clearLocalSession(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  private abrir(sesion: Sesion): void {
    localStorage.setItem('token', sesion.token);
    localStorage.setItem('user', JSON.stringify(sesion.user));
  }
}
