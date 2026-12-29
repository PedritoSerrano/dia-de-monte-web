import { RenderMode, ServerRoute } from '@angular/ssr';

const publicas = ['', 'finca/:id', 'organizador/:id', 'insertar/:id', 'privacidad', 'condiciones', 'creditos'];
const conSesion = [
  'entrar', 'registro', 'recuperar', 'nueva-contrasena/:token', 'mis-reservas', 'cuenta',
  'dashboard', 'gestion-fincas', 'reservas', 'calendario', 'calendario/importar', 'jornadas/:id/asistentes', 'usuarios',
];

/** Lo público sale ya escrito del servidor, para WhatsApp y los buscadores. Lo que pide sesión se pinta en el navegador. */
export const rutasServidor: ServerRoute[] = [
  ...publicas.map((path): ServerRoute => ({ path, renderMode: RenderMode.Server })),
  ...conSesion.map((path): ServerRoute => ({ path, renderMode: RenderMode.Client })),
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];
