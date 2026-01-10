import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Evento } from '../models/evento.interface';

@Injectable({
  providedIn: 'root'
})
export class EventoService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/eventos`;

  getAll(): Observable<Evento[]> {
    return this.http.get<Evento[]>(this.apiUrl).pipe(
      catchError(error => {
        console.error('Error fetching eventos:', error);
        throw error;
      })
    );
  }

  getById(id: number): Observable<Evento> {
    return this.http.get<Evento>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        console.error(`Error fetching evento ${id}:`, error);
        throw error;
      })
    );
  }

  create(data: Evento): Observable<Evento> {
    return this.http.post<Evento>(this.apiUrl, data).pipe(
      catchError(error => {
        console.error('Error creating evento:', error);
        throw error;
      })
    );
  }

  update(id: number, data: Evento): Observable<Evento> {
    return this.http.put<Evento>(`${this.apiUrl}/${id}`, data).pipe(
      catchError(error => {
        console.error(`Error updating evento ${id}:`, error);
        throw error;
      })
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        console.error(`Error deleting evento ${id}:`, error);
        throw error;
      })
    );
  }
}
