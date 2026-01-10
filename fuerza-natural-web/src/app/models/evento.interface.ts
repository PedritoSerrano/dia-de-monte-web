export interface Evento {
  id?: number;
  nombre: string;
  descripcion?: string;
  fecha_inicio: string;
  fecha_fin: string;
  ubicacion?: string;
  precio?: number;
  capacidad?: number;
  finca_id?: number;
  estado?: string;
  created_at?: string;
  updated_at?: string;
}
