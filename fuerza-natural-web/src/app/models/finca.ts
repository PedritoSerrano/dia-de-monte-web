export interface Finca {
  id?: number;
  id_propietario: number;
  nombre: string;
  ubicacion: string;
  extension: number;
  descripcion: string;
  precio_base?: number;
  imagen?: string;
  imagenes?: string[];
  estado: string;
  valoracion_avg?: number | string;
  valoracion_count?: number;
  created_at?: string;
  updated_at?: string;
}