export interface Finca {
  id?: number;
  id_propietario: number;
  nombre: string;
  ubicacion: string;
  extension: number;
  descripcion: string;
  imagen?: string;
  estado: string;
  created_at?: string;
  updated_at?: string;
}