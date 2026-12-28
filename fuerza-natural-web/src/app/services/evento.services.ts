import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Evento } from '../models/evento';
import { ListaAsistentes } from '../models/reserva';
import { FilaTemporada } from '../utils/temporada';

/** Qué pasaría con una fila de la temporada al publicarla. */
export interface Revision {
  estado: 'lista' | 'repetida' | 'pasada' | 'error';
  finca_nueva: boolean;
  errores: string[];
}


@Injectable({
  providedIn: 'root'
})
export class EventoService {
  private apiUrl = `${environment.apiUrl}/eventos`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Evento[]> {
    return this.http.get<any>(this.apiUrl).pipe(
      map(response => {
        return Array.isArray(response) ? response : (response.data || []);
      })
    );
  }

  getById(id: number): Observable<Evento> {
    return this.http.get<Evento>(`${this.apiUrl}/${id}`);
  }

  create(evento: Partial<Evento>): Observable<Evento> {
    return this.http.post<Evento>(this.apiUrl, evento);
  }

  update(id: number, evento: Partial<Evento>): Observable<Evento> {
    return this.http.put<Evento>(`${this.apiUrl}/${id}`, evento);
  }

  /** Suspende la jornada, cancela sus reservas y avisa por correo a los clientes. */
  cancelar(id: number): Observable<{ reservas_canceladas: number }> {
    return this.http.post<{ reservas_canceladas: number }>(`${this.apiUrl}/${id}/cancelar`, {});
  }

  asistentes(id: string): Observable<ListaAsistentes> {
    return this.http.get<ListaAsistentes>(`${this.apiUrl}/${id}/asistentes`);
  }

  sortear(id: string, puestos: string[]): Observable<ListaAsistentes> {
    return this.http.post<ListaAsistentes>(`${this.apiUrl}/${id}/sorteo`, { puestos });
  }

  /** Comprueba la lista sin guardar nada. Devuelve una revisión por fila, en el mismo orden. */
  revisarTemporada(jornadas: FilaTemporada[]): Observable<Revision[]> {
    return this.http.post<{ filas: Revision[] }>(`${this.apiUrl}/importar`, { jornadas, comprobar: true }).pipe(map((r) => r.filas));
  }

  /** O se publican todas o ninguna. */
  publicarTemporada(jornadas: FilaTemporada[]): Observable<{ publicadas: number }> {
    return this.http.post<{ publicadas: number }>(`${this.apiUrl}/importar`, { jornadas });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
