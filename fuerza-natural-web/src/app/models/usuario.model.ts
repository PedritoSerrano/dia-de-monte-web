export interface Usuario {
  id?: number;
  nombre: string;
  apellidos: string;
  email: string;
  contraseña?: string;
  tipo: string;
  fecha_registro: string;
  telefono?: string;
  direccion?: string;
  numero_reservas: number;
  estado: string;
  created_at?: string;
  updated_at?: string;
}
