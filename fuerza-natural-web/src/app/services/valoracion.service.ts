import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Valoracion } from '../models/valoracion.interface';

@Injectable({
  providedIn: 'root'
})
export class ValoracionService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/valoraciones`;

  getAll(): Observable<Valoracion[]> {
    return this.http.get<Valoracion[]>(this.apiUrl).pipe(
      catchError(error => {
        console.error('Error fetching valoraciones:', error);
        throw error;
      })
    );
  }

  getById(id: number): Observable<Valoracion> {
    return this.http.get<Valoracion>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        console.error(`Error fetching valoracion ${id}:`, error);
        throw error;
      })
    );
  }

  create(data: Valoracion): Observable<Valoracion> {
    return this.http.post<Valoracion>(this.apiUrl, data).pipe(
      catchError(error => {
        console.error('Error creating valoracion:', error);
        throw error;
      })
    );
  }

  update(id: number, data: Valoracion): Observable<Valoracion> {
    return this.http.put<Valoracion>(`${this.apiUrl}/${id}`, data).pipe(
      catchError(error => {
        console.error(`Error updating valoracion ${id}:`, error);
        throw error;
      })
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        console.error(`Error deleting valoracion ${id}:`, error);
        throw error;
      })
    );
  }
}
