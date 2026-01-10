export interface Reserva {
  id?: number;
  usuario_id: number;
  finca_id?: number;
  evento_id?: number;
  fecha_inicio: string;
  fecha_fin: string;
  numero_personas?: number;
  precio_total?: number;
  estado?: string;
  comentarios?: string;
  created_at?: string;
  updated_at?: string;
}
