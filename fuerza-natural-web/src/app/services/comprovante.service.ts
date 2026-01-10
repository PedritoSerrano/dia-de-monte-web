import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Comprovante } from '../models/comprovante.interface';

@Injectable({
  providedIn: 'root'
})
export class ComprovanteService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/comprovantes`;

  getAll(): Observable<Comprovante[]> {
    return this.http.get<Comprovante[]>(this.apiUrl).pipe(
      catchError(error => {
        console.error('Error fetching comprovantes:', error);
        throw error;
      })
    );
  }

  getById(id: number): Observable<Comprovante> {
    return this.http.get<Comprovante>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        console.error(`Error fetching comprovante ${id}:`, error);
        throw error;
      })
    );
  }

  create(data: Comprovante): Observable<Comprovante> {
    return this.http.post<Comprovante>(this.apiUrl, data).pipe(
      catchError(error => {
        console.error('Error creating comprovante:', error);
        throw error;
      })
    );
  }

  update(id: number, data: Comprovante): Observable<Comprovante> {
    return this.http.put<Comprovante>(`${this.apiUrl}/${id}`, data).pipe(
      catchError(error => {
        console.error(`Error updating comprovante ${id}:`, error);
        throw error;
      })
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        console.error(`Error deleting comprovante ${id}:`, error);
        throw error;
      })
    );
  }
}
