export interface Valoracion {
  id?: number;
  usuario_id: number;
  finca_id?: number;
  evento_id?: number;
  puntuacion: number;
  comentario?: string;
  created_at?: string;
  updated_at?: string;
}
