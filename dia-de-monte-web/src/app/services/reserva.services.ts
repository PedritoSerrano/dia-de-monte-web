import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Reserva } from '../models/reserva';


@Injectable({
  providedIn: 'root'
})
export class ReservaService {
  private apiUrl = `${environment.apiUrl}/reservas`;

  /** Reservas sin responder, según la última carga. Lo enseña el menú. */
  readonly pendientes = signal(0);

  constructor(private http: HttpClient) {}

  getAll(): Observable<Reserva[]> {
    return this.http.get<any>(this.apiUrl).pipe(
      map(response => {
        return Array.isArray(response) ? response : (response.data || []);
      }),
      tap((reservas: Reserva[]) => this.pendientes.set(reservas.filter((r) => r.estado === 'pendiente').length))
    );
  }

  getById(id: number): Observable<Reserva> {
    return this.http.get<Reserva>(`${this.apiUrl}/${id}`);
  }

  create(reserva: Partial<Reserva>): Observable<Reserva> {
    return this.http.post<Reserva>(this.apiUrl, reserva);
  }

  update(id: number, reserva: Partial<Reserva>): Observable<Reserva> {
    return this.http.put<Reserva>(`${this.apiUrl}/${id}`, reserva);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}