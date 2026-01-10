import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Valoracion } from '../models/valoracion';
import { environment } from '../../environments/environment.prod';

@Injectable({
  providedIn: 'root'
})
export class ValoracionService {
  private apiUrl = `${environment.apiUrl}/Valoracion`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Valoracion[]> {
    return this.http.get<Valoracion[]>(this.apiUrl);
  }

  getById(id: number): Observable<Valoracion> {
    return this.http.get<Valoracion>(`${this.apiUrl}/${id}`);
  }

  create(valoracion: Valoracion): Observable<Valoracion> {
    return this.http.post<Valoracion>(this.apiUrl, valoracion);
  }

  update(id: number, valoracion: Valoracion): Observable<Valoracion> {
    return this.http.put<Valoracion>(`${this.apiUrl}/${id}`, valoracion);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}