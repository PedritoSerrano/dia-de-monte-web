export interface Finca {
  id?: number;
  id_propietario: number;
  nombre: string;
  ubicación: string;
  extensión: number;
  descripción: string;
  imágenes?: string;
  estado: string;
  created_at?: string;
  updated_at?: string;
}
