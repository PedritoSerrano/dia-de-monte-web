export interface Valoracion {
  id?: number;
  id_reserva: number;
  id_usuario: number;
  puntuación: number;
  comentario?: string;
  fecha_valoración: string;
  created_at?: string;
  updated_at?: string;
}
