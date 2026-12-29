import { Routes } from '@angular/router';
import { adminGuard, panelGuard, sesionGuard } from './guards/auth.guard';

const acceso = () => import('./pages/login/login-pages/login-pages').then((m) => m.LoginPages);

export const routes: Routes = [
  { path: 'entrar', title: 'Entrar | Día de Monte', loadComponent: acceso, data: { modo: 'entrar' } },
  { path: 'registro', title: 'Crear cuenta | Día de Monte', loadComponent: acceso, data: { modo: 'registro' } },
  { path: 'recuperar', title: 'Recuperar cuenta | Día de Monte', loadComponent: acceso, data: { modo: 'recuperar' } },
  { path: 'nueva-contrasena/:token', title: 'Nueva contraseña | Día de Monte', loadComponent: acceso, data: { modo: 'nueva' } },

  // Lo que ve un cliente, sin instalar nada. Va antes que el panel: los dos cuelgan de la raíz y gana el primero.
  {
    path: '',
    loadComponent: () => import('./layouts/publico/publico').then((m) => m.Publico),
    children: [
      { path: '', pathMatch: 'full', title: 'Monterías, recechos y visitas | Día de Monte', loadComponent: () => import('./pages/buscar/buscar').then((m) => m.Buscar) },
      { path: 'finca/:id', title: 'Finca | Día de Monte', loadComponent: () => import('./pages/finca/finca').then((m) => m.PaginaFinca) },
      { path: 'organizador/:id', title: 'Organizador | Día de Monte', loadComponent: () => import('./pages/organizador/organizador').then((m) => m.PaginaOrganizador) },
      { path: 'mis-reservas', title: 'Mis reservas | Día de Monte', canActivate: [sesionGuard], loadComponent: () => import('./pages/mis-reservas/mis-reservas').then((m) => m.MisReservas) },
      { path: 'cuenta', title: 'Tu cuenta | Día de Monte', canActivate: [sesionGuard], loadComponent: () => import('./pages/cuenta/cuenta').then((m) => m.Cuenta) },
      { path: 'privacidad', title: 'Privacidad | Día de Monte', data: { privacidad: true, descripcion: 'Qué datos guarda Día de Monte, quién los ve, cuándo se borran y cómo pedir que se borren antes.' }, loadComponent: () => import('./pages/legal/legal').then((m) => m.Legal) },
      { path: 'condiciones', title: 'Condiciones | Día de Monte', data: { privacidad: false, descripcion: 'Cómo funcionan las reservas, los pagos a la finca y las cancelaciones en Día de Monte.' }, loadComponent: () => import('./pages/legal/legal').then((m) => m.Legal) },
    ],
  },

  // Panel de administradores y organizadores.
  {
    path: '',
    canActivate: [panelGuard],
    loadComponent: () => import('./layouts/admin-layout/admin-layout-component/admin-layout-component').then((m) => m.AdminLayoutComponent),
    children: [
      { path: 'dashboard', title: 'Inicio | Día de Monte', loadComponent: () => import('./pages/dashboard/dashboard-page/dashboard-page').then((m) => m.DashboardPage) },
      { path: 'gestion-fincas', title: 'Fincas | Día de Monte', loadComponent: () => import('./pages/gestion/gestion-fincas/gestion-fincas').then((m) => m.GestionFincas) },
      { path: 'reservas', title: 'Reservas | Día de Monte', loadComponent: () => import('./pages/reservas/reserva/reserva').then((m) => m.ReservaComponent) },
      { path: 'calendario', title: 'Calendario | Día de Monte', loadComponent: () => import('./pages/calendario/calendario').then((m) => m.Calendario) },
      { path: 'calendario/importar', title: 'Cargar la temporada | Día de Monte', loadComponent: () => import('./pages/importar/importar').then((m) => m.Importar) },
      { path: 'jornadas/:id/asistentes', title: 'Asistentes | Día de Monte', loadComponent: () => import('./pages/asistentes/asistentes').then((m) => m.Asistentes) },
      { path: 'usuarios', title: 'Usuarios | Día de Monte', canActivate: [adminGuard], loadComponent: () => import('./pages/users/users-page/users-page').then((m) => m.UsersPage) },
    ],
  },
  { path: 'insertar/:id', title: 'Jornadas | Día de Monte', loadComponent: () => import('./pages/insertar/insertar').then((m) => m.Insertar) },
  { path: 'creditos', title: 'Autores de las fotos | Día de Monte', loadComponent: () => import('./pages/creditos/creditos').then((m) => m.Creditos) },
  {
    path: '**',
    loadComponent: () => import('./layouts/publico/publico').then((m) => m.Publico),
    children: [{ path: '**', title: 'Página no encontrada | Día de Monte', loadComponent: () => import('./pages/no-encontrada/no-encontrada').then((m) => m.NoEncontrada) }],
  },
];
