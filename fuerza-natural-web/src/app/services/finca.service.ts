import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Finca } from '../models/finca.interface';

@Injectable({
  providedIn: 'root'
})
export class FincaService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/fincas`;

  getAll(): Observable<Finca[]> {
    return this.http.get<Finca[]>(this.apiUrl).pipe(
      catchError(error => {
        console.error('Error fetching fincas:', error);
        throw error;
      })
    );
  }

  getById(id: number): Observable<Finca> {
    return this.http.get<Finca>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        console.error(`Error fetching finca ${id}:`, error);
        throw error;
      })
    );
  }

  create(data: Finca): Observable<Finca> {
    return this.http.post<Finca>(this.apiUrl, data).pipe(
      catchError(error => {
        console.error('Error creating finca:', error);
        throw error;
      })
    );
  }

  update(id: number, data: Finca): Observable<Finca> {
    return this.http.put<Finca>(`${this.apiUrl}/${id}`, data).pipe(
      catchError(error => {
        console.error(`Error updating finca ${id}:`, error);
        throw error;
      })
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(error => {
        console.error(`Error deleting finca ${id}:`, error);
        throw error;
      })
    );
  }
}
