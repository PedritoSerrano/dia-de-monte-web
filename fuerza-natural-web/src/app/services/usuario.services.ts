import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError, switchMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Usuario } from '../models/usuario';


@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private apiUrl = `${environment.apiUrl}/Usuario`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Usuario[]> {
    console.log('🔵 Llamando a API de usuarios:', this.apiUrl);
    return this.http.get<any>(this.apiUrl).pipe(
      map(response => {
        console.log('📦 Respuesta de API usuarios:', response);
        // Laravel puede devolver { data: [...] } o directamente el array
        const usuarios = Array.isArray(response) ? response : (response.data || []);
        console.log('👥 Usuarios procesados:', usuarios);
        return usuarios;
      })
    );
  }

  getById(id: number): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.apiUrl}/${id}`);
  }

  create(usuario: Usuario): Observable<Usuario> {
    return this.http.post<Usuario>(this.apiUrl, usuario);
  }

  update(id: number, usuario: Usuario): Observable<Usuario> {
    return this.http.put<Usuario>(`${this.apiUrl}/${id}`, usuario);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  /**
   * Revoca todos los tokens activos del usuario (lo expulsa de Flutter/app móvil).
   * El backend (Laravel Sanctum) debe exponer este endpoint.
   * Si no existe, el DELETE del usuario ya debería hacer cascade delete de tokens.
   */
  revocarSesiones(id: number): Observable<any> {
    return this.http
      .post(`${this.apiUrl}/${id}/revocar-sesiones`, {})
      .pipe(catchError(() => of(null))); // No bloquea si el endpoint no existe
  }

  /**
   * Elimina al usuario y previamente revoca sus sesiones activas.
   */
  deleteConRevocacion(id: number): Observable<void> {
    return this.revocarSesiones(id).pipe(
      switchMap(() => this.delete(id))
    );
  }
}