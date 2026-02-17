import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Finca } from '../models/finca';


@Injectable({
  providedIn: 'root'
})
export class FincaService {
  private apiUrl = `${environment.apiUrl}/fincas`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Finca[]> {
    return this.http.get<any>(this.apiUrl).pipe(
      map(response => {
        // Laravel puede devolver { data: [...] } o directamente el array
        return Array.isArray(response) ? response : (response.data || []);
      })
    );
  }

  getById(id: number): Observable<Finca> {
    return this.http.get<Finca>(`${this.apiUrl}/${id}`);
  }

  create(finca: Finca): Observable<Finca> {
    console.log('📤 Creando finca en:', this.apiUrl);
    console.log('📦 Datos enviados:', finca);
    return this.http.post<Finca>(this.apiUrl, finca).pipe(
      map(response => {
        console.log('✅ Respuesta del servidor:', response);
        return response;
      })
    );
  }

  update(id: number, finca: Finca): Observable<Finca> {
    return this.http.put<Finca>(`${this.apiUrl}/${id}`, finca);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}