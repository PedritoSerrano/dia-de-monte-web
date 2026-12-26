import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.services';

/** Hay que haber entrado. */
export const sesionGuard: CanActivateFn = (_, estado) =>
  inject(AuthService).isAuthenticated() || inject(Router).createUrlTree(['/entrar'], { queryParams: { volver: estado.url } });

/** El panel, para administradores y organizadores. */
export const panelGuard: CanActivateFn = (ruta, estado) => {
  const permitido = inject(AuthService).esOrganizador();
  const router = inject(Router);
  const sesion = sesionGuard(ruta, estado);
  return sesion !== true ? sesion : permitido || router.createUrlTree(['/mis-reservas']);
};

export const adminGuard: CanActivateFn = () => inject(AuthService).isAdmin() || inject(Router).createUrlTree(['/dashboard']);
