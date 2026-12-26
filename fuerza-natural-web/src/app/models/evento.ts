import { Finca } from './finca';
import { Reserva } from './reserva';

export interface Evento {
  id?: number;
  id_finca: number;
  tipo: string;
  titulo: string;
  descripcion: string;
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