export interface Finca {
  id?: number;
  nombre: string;
  descripcion?: string;
  ubicacion?: string;
  precio_noche?: number;
  capacidad?: number;
  servicios?: string;
  imagenes?: string;
  usuario_id?: number;
  estado?: string;
  created_at?: string;
  updated_at?: string;
}
