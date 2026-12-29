import { HttpClient } from '@angular/common/http';
import { EMPTY, Observable, expand, reduce } from 'rxjs';

interface Pagina<T> {
  data: T[];
  current_page: number;
  last_page: number;
}

/** Pide todas las páginas de una lista, de cien en cien. */
export function todasLasPaginas<T>(http: HttpClient, url: string): Observable<T[]> {
  const pedir = (page: number) => http.get<Pagina<T>>(url, { params: { per_page: 100, page } });

  return pedir(1).pipe(
    expand((p) => (p.current_page < p.last_page ? pedir(p.current_page + 1) : EMPTY)),
    reduce((todo, p) => [...todo, ...p.data], [] as T[]),
  );
}
