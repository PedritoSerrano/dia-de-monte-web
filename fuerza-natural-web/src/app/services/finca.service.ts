import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Finca } from '../models/finca.model';

@Injectable({
  providedIn: 'root'
})
export class FincaService {
  private apiUrl = `${environment.apiUrl}/Finca`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Finca[]> {
    return this.http.get<Finca[]>(this.apiUrl);
  }

  getById(id: number): Observable<Finca> {
    return this.http.get<Finca>(`${this.apiUrl}/${id}`);
  }

  create(finca: Finca): Observable<Finca> {
    return this.http.post<Finca>(this.apiUrl, finca);
  }

  update(id: number, finca: Finca): Observable<Finca> {
    return this.http.put<Finca>(`${this.apiUrl}/${id}`, finca);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
