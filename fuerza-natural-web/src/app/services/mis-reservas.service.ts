import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { Asistente, MiReserva, Reserva } from '../models/reserva';

export interface PeticionReserva {
  finca_id: number;
  fecha: string;
  tipo_reserva: string;
  numero_personas: number;
  notas: string;
}

/** Las reservas de quien ha entrado, como cliente. */
@Injectable({ providedIn: 'root' })
export class MisReservasService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/mis-reservas`;

  getAll = () => this.http.get<MiReserva[]>(this.url);
  crear = (peticion: PeticionReserva) => this.http.post<{ reserva: Reserva }>(this.url, peticion);
  cancelar = (id: number) => this.http.post<MiReserva>(`${this.url}/${id}/cancelar`, {});
  guardarAsistentes = (id: number, asistentes: Asistente[]) => this.http.patch<MiReserva>(`${this.url}/${id}/asistentes`, { asistentes });
  valorar = (id_reserva: number, puntuacion: number, comentario: string) =>
    this.http.post(`${environment.apiUrl}/mis-valoraciones`, { id_reserva, puntuacion, comentario });
}
