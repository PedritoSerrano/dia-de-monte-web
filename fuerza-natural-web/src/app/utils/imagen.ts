import { environment } from '../../environments/environment';

/** La API guarda rutas relativas ("/storage/..."): aquí se completan con su dirección. */
export function urlImagen(ruta?: string | null): string {
  if (!ruta || ruta.startsWith('http')) return ruta ?? '';

  return environment.apiUrl.replace(/\/api$/, '') + (ruta.startsWith('/') ? ruta : `/${ruta}`);
}
