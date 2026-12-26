import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { FincaPublica, Jornada, Organizador, Resena } from '../models/catalogo';
import { todasLasPaginas } from './paginas';

/** Lo que se ve sin cuenta. */
@Injectable({ providedIn: 'root' })
export class CatalogoService {
  private http = inject(HttpClient);
  private api = environment.apiUrl;

  fincas = () => todasLasPaginas<FincaPublica>(this.http, `${this.api}/fincas`);
  jornadas = () => todasLasPaginas<Jornada>(this.http, `${this.api}/jornadas`);
  finca = (id: string) => this.http.get<FincaPublica>(`${this.api}/fincas/${id}`);
  jornadasDe = (id: string) => this.http.get<Jornada[]>(`${this.api}/fincas/${id}/jornadas`);
  resenasDe = (id: string) => this.http.get<Resena[]>(`${this.api}/fincas/${id}/resenas`);
  organizador = (id: string) => this.http.get<Organizador>(`${this.api}/organizadores/${id}`);
}
