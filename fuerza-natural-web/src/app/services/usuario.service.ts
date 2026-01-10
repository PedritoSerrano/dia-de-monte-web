import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Usuario } from '../models/usuario.interface';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/usuarios`;

  getAll(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.apiUrl).pipe(
      catchError(error => {
        console.error('Error fetching usuarios:', error);
        throw error;
      })
    );
  }

  getById(id: number): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        console.error(`Error fetching usuario ${id}:`, error);
        throw error;
      })
    );
  }

  create(data: Usuario): Observable<Usuario> {
    return this.http.post<Usuario>(this.apiUrl, data).pipe(
      catchError(error => {
        console.error('Error creating usuario:', error);
        throw error;
      })
    );
  }

  update(id: number, data: Usuario): Observable<Usuario> {
    return this.http.put<Usuario>(`${this.apiUrl}/${id}`, data).pipe(
      catchError(error => {
        console.error(`Error updating usuario ${id}:`, error);
        throw error;
      })
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        console.error(`Error deleting usuario ${id}:`, error);
        throw error;
      })
    );
  }
}
