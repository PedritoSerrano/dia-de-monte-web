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
  created_at?: string;
  updated_at?: string;
}
