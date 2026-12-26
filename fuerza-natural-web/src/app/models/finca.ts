export interface Finca {
  id?: number;
  id_propietario: number;
  nombre: string;
  ubicacion: string;
  latitud?: number | null;
  longitud?: number | null;
  extension: number;
  descripcion: string;
  precio_base?: number;
  imagenes?: string[] | null;
  capacidad?: number | null;
  especies?: string[] | null;
  servicios?: string[] | null;
  normas?: string | null;
  senal_porcentaje?: number;
  dias_cancelacion?: number;
  instrucciones_pago?: string | null;
  admite_peticiones?: boolean;
  estado: string;
  valoracion_avg?: number | string;
  valoracion_count?: number;
  created_at?: string;
  updated_at?: string;
}
