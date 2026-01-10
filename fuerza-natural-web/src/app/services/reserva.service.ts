import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Reserva } from '../models/reserva.interface';

@Injectable({
  providedIn: 'root'
})
export class ReservaService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/reservas`;

  getAll(): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(this.apiUrl).pipe(
      catchError(error => {
        console.error('Error fetching reservas:', error);
        throw error;
      })
    );
  }

  getById(id: number): Observable<Reserva> {
    return this.http.get<Reserva>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        console.error(`Error fetching reserva ${id}:`, error);
        throw error;
      })
    );
  }

  create(data: Reserva): Observable<Reserva> {
    return this.http.post<Reserva>(this.apiUrl, data).pipe(
      catchError(error => {
        console.error('Error creating reserva:', error);
        throw error;
      })
    );
  }

  update(id: number, data: Reserva): Observable<Reserva> {
    return this.http.put<Reserva>(`${this.apiUrl}/${id}`, data).pipe(
      catchError(error => {
        console.error(`Error updating reserva ${id}:`, error);
        throw error;
      })
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        console.error(`Error deleting reserva ${id}:`, error);
        throw error;
      })
    );
  }
}
