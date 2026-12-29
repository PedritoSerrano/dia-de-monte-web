import { Routes } from '@angular/router';
import { routes } from './app.routes';
import { rutasServidor } from './app.routes.server';

describe('Rutas', () => {
  it('el servidor conoce todas las de la web: la que falte respondería 404', () => {
    const direcciones = (lista: Routes): string[] => lista.flatMap((r) => (r.children ? direcciones(r.children) : [r.path!]));
    const delServidor = rutasServidor.map((r) => r.path);

    expect(direcciones(routes).filter((d) => !delServidor.includes(d))).toEqual([]);
  });
});
