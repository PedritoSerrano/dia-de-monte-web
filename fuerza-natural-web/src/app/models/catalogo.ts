import { Finca } from './finca';

/** Una jornada abierta, tal como la ve cualquiera. */
export interface Jornada {
  id: number;
  tipo: string;
  fecha: string;
  precio: string;
  plazas_max: number;
  plazas_libres: number;
  finca?: Pick<Finca, 'nombre' | 'ubicacion' | 'imagenes'> & { id: number };
}

export interface FincaPublica extends Finca {
  id: number;
  organizador: { id: number; nombre: string };
}

export interface Organizador {
  id: number;
  nombre: string;
  fincas: (Pick<Finca, 'nombre' | 'ubicacion' | 'imagenes' | 'precio_base' | 'especies'> & { id: number })[];
  jornadas: Jornada[];
}

export interface Resena {
  id: number;
  puntuacion: number;
  comentario: string | null;
  fecha_valoracion: string;
  usuario_nombre: string;
}
