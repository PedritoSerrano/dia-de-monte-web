import { Ficha } from './evento';
import { Finca } from './finca';

/** Una jornada abierta, tal como la ve cualquiera. */
export interface Jornada extends Ficha {
  id: number;
  tipo: string;
  fecha: string;
  precio: string;
  plazas_max: number;
  plazas_libres: number;
  especies: string[];
  detalles: string | null;
  finca?: Pick<Finca, 'nombre' | 'ubicacion' | 'imagenes'> & { id: number };
}

export interface FincaPublica extends Finca {
  id: number;
  organizador: { id: number; nombre: string; whatsapp: string | null };
}

export interface Organizador {
  id: number;
  nombre: string;
  /** Con prefijo y sin «+». Vacío si no quiere que le escriban. */
  whatsapp: string | null;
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
