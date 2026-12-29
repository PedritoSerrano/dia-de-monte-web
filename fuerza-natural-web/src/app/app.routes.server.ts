import { RenderMode, ServerRoute } from '@angular/ssr';

const publicas = ['', 'finca/:id', 'organizador/:id', 'insertar/:id', 'privacidad', 'condiciones', 'creditos'];

/** Lo público sale ya escrito del servidor, para WhatsApp y los buscadores. Lo que pide sesión se pinta en el navegador. */
export const rutasServidor: ServerRoute[] = [
  ...publicas.map((path): ServerRoute => ({ path, renderMode: RenderMode.Server })),
  { path: '**', renderMode: RenderMode.Client },
];
