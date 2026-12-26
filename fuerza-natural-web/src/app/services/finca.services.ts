import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Finca } from '../models/finca';
import { AuthService } from './auth.services';
import { todasLasPaginas } from './paginas';

/** Fincas del panel: todas para el administrador; para un organizador, las suyas. */
@Injectable({ providedIn: 'root' })
export class FincaService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  private get url(): string {
    return `${environment.apiUrl}/${this.auth.isAdmin() ? 'fincas' : 'mis-fincas'}`;
  }

  getAll(): Observable<Finca[]> {
    return this.auth.isAdmin() ? todasLasPaginas<Finca>(this.http, this.url) : this.http.get<Finca[]>(this.url);
  }

  update(id: number, finca: Partial<Finca>): Observable<unknown> {
    const url = `${this.url}/${id}`;
    return this.auth.isAdmin() ? this.http.put(url, finca) : this.http.patch(url, finca);
  }

  create(finca: Partial<Finca>): Observable<{ finca: Finca }> {
    return this.http.post<{ finca: Finca }>(this.url, finca);
  }

  /** Se suman a las que ya tiene. PHP solo lee archivos en un POST, así que el PATCH va dentro. */
  subirFotos(id: number, fotos: File[]): Observable<{ finca: Finca }> {
    const datos = new FormData();
    datos.append('_method', 'PATCH');
    fotos.forEach((foto) => datos.append('imagenes[]', foto));
    return this.http.post<{ finca: Finca }>(`${this.url}/${id}`, datos);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
