import { Finca } from './finca';
import { Reserva } from './reserva';

/** Lo que un cazador quiere saber de la jornada antes de reservar. */
export interface Ficha {
  especies: string[] | null;
  cupo: string | null;
  terreno: 'abierto' | 'cercado' | null;
  garantia: string | null;
  incluye: string | null;
  ultimo_resultado: string | null;
}

export interface Evento extends Partial<Ficha> {
  id?: number;
  id_finca: number;
  tipo: string;
  titulo: string;
  descripcion: string | null;
  fecha_inicio: string;
  fecha_fin: string;
  precio: number;
  plazas_max: number;
  estado: string;
  finca?: Finca;
  reservas?: Reserva[];
  created_at?: string;
  updated_at?: string;
}