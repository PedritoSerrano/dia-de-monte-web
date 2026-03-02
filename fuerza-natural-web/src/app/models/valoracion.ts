export interface Valoracion {
  id?: number;
  id_reserva: number;
  id_usuario: number;
  id_finca?: number;
  puntuacion: number;
  comentario?: string;
  fecha_valoracion: string;
  created_at?: string;
  updated_at?: string;
}