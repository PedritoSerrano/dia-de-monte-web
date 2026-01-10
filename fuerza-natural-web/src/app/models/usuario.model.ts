export interface Usuario {
  id?: number;
  nombre: string;
  apellidos: string;
  email: string;
  contraseña?: string;
  tipo: string;
  fecha_registro: string;
  teléfono?: string;
  dirección?: string;
  número_reservas: number;
  estado: string;
  created_at?: string;
  updated_at?: string;
}
