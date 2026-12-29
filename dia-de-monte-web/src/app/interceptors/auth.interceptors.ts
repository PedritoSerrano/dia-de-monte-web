import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.services';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const auth = inject(AuthService);
  const token = auth.token();

  // Content-Type lo pone Angular según el cuerpo (JSON o archivos).
  const clonedRequest = req.clone({
    setHeaders: {
      'Accept': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    }
  });

  return next(clonedRequest).pipe(
    catchError((error: HttpErrorResponse) => {
      // Sesión caducada o cerrada por un administrador: se vuelve a entrar y después a la misma página.
      if (error.status === 401) {
        auth.clearLocalSession();
        router.navigate(['/entrar'], { queryParams: { volver: router.url } });
      }
      return throwError(() => error);
    })
  );
};
