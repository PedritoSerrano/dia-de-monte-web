import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { email, password })
      .pipe(tap((response: any) => {
        if (response.token) {
          localStorage.setItem('token', response.token);
        }
        if (response.user) {
          localStorage.setItem('user', JSON.stringify(response.user));
        }
      }));
  }

  register(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, data);
  }

  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/logout`, {})
      .pipe(tap(() => {
        this.clearLocalSession();
      }));
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUser(): any {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  isAdmin(): boolean {
    const user = this.getUser();
    if (!user) return false;
    const role = user.tipo_usuario ?? user.role ?? user.tipo ?? '';
    return role.toLowerCase() === 'admin';
  }

  isSuspended(): boolean {
    const user = this.getUser();
    if (!user) return false;
    const estado = user.estado ?? user.status ?? '';
    return estado.toLowerCase() === 'suspendido' || estado.toLowerCase() === 'suspended';
  }

  clearLocalSession(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
}