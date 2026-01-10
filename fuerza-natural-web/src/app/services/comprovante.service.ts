import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Comprovante } from '../models/comprovante.model';

@Injectable({
  providedIn: 'root'
})
export class ComprovanteService {
  private apiUrl = `${environment.apiUrl}/Comprovante`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Comprovante[]> {
    return this.http.get<Comprovante[]>(this.apiUrl);
  }

  getById(id: number): Observable<Comprovante> {
    return this.http.get<Comprovante>(`${this.apiUrl}/${id}`);
  }

  create(data: Comprovante): Observable<Comprovante> {
    return this.http.post<Comprovante>(this.apiUrl, data);
  }

  update(id: number, data: Comprovante): Observable<Comprovante> {
    return this.http.put<Comprovante>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
