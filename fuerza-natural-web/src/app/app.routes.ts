import { Routes } from '@angular/router';
import { adminGuard, panelGuard, sesionGuard } from './guards/auth.guard';

const acceso = () => import('./pages/login/login-pages/login-pages').then((m) => m.LoginPages);

export const routes: Routes = [
  { path: 'entrar', title: 'Entrar | Fuerza Natural', loadComponent: acceso, data: { modo: 'entrar' } },
  { path: 'registro', title: 'Crear cuenta | Fuerza Natural', loadComponent: acceso, data: { modo: 'registro' } },
  { path: 'recuperar', title: 'Recuperar cuenta | Fuerza Natural', loadComponent: acceso, data: { modo: 'recuperar' } },
  { path: 'nueva-contrasena/:token', title: 'Nueva contraseña | Fuerza Natural', loadComponent: acceso, data: { modo: 'nueva' } },

  // Lo que ve un cliente, sin instalar nada. Va antes que el panel: los dos cuelgan de la raíz y gana el primero.
  {
    path: '',
    loadComponent: () => import('./layouts/publico/publico').then((m) => m.Publico),
    children: [
      { path: '', pathMatch: 'full', title: 'Monterías, recechos y visitas | Fuerza Natural', loadComponent: () => import('./pages/buscar/buscar').then((m) => m.Buscar) },
      { path: 'finca/:id', title: 'Finca | Fuerza Natural', loadComponent: () => import('./pages/finca/finca').then((m) => m.PaginaFinca) },
      { path: 'organizador/:id', title: 'Organizador | Fuerza Natural', loadComponent: () => import('./pages/organizador/organizador').then((m) => m.PaginaOrganizador) },
      { path: 'mis-reservas', title: 'Mis reservas | Fuerza Natural', canActivate: [sesionGuard], loadComponent: () => import('./pages/mis-reservas/mis-reservas').then((m) => m.MisReservas) },
      { path: 'cuenta', title: 'Tu cuenta | Fuerza Natural', canActivate: [sesionGuard], loadComponent: () => import('./pages/cuenta/cuenta').then((m) => m.Cuenta) },
      { path: 'privacidad', title: 'Privacidad | Fuerza Natural', data: { privacidad: true }, loadComponent: () => import('./pages/legal/legal').then((m) => m.Legal) },
      { path: 'condiciones', title: 'Condiciones | Fuerza Natural', data: { privacidad: false }, loadComponent: () => import('./pages/legal/legal').then((m) => m.Legal) },
    ],
  },

  // Panel de administradores y organizadores.
  {
    path: '',
    canActivate: [panelGuard],
    loadComponent: () => import('./layouts/admin-layout/admin-layout-component/admin-layout-component').then((m) => m.AdminLayoutComponent),
    children: [
      { path: 'dashboard', title: 'Inicio | Fuerza Natural', loadComponent: () => import('./pages/dashboard/dashboard-page/dashboard-page').then((m) => m.DashboardPage) },
      { path: 'gestion-fincas', title: 'Fincas | Fuerza Natural', loadComponent: () => import('./pages/gestion/gestion-fincas/gestion-fincas').then((m) => m.GestionFincas) },
      { path: 'reservas', title: 'Reservas | Fuerza Natural', loadComponent: () => import('./pages/reservas/reserva/reserva').then((m) => m.ReservaComponent) },
      { path: 'calendario', title: 'Calendario | Fuerza Natural', loadComponent: () => import('./pages/calendario/calendario').then((m) => m.Calendario) },
      { path: 'calendario/importar', title: 'Cargar la temporada | Fuerza Natural', loadComponent: () => import('./pages/importar/importar').then((m) => m.Importar) },
      { path: 'jornadas/:id/asistentes', title: 'Asistentes | Fuerza Natural', loadComponent: () => import('./pages/asistentes/asistentes').then((m) => m.Asistentes) },
      { path: 'usuarios', title: 'Usuarios | Fuerza Natural', canActivate: [adminGuard], loadComponent: () => import('./pages/users/users-page/users-page').then((m) => m.UsersPage) },
    ],
  },
  { path: 'creditos', title: 'Autores de las fotos | Fuerza Natural', loadComponent: () => import('./pages/creditos/creditos').then((m) => m.Creditos) },
  { path: '**', redirectTo: '' },
];
