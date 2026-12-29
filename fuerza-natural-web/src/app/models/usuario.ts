export interface Usuario {
  id?: number;
  name?: string;
  email: string;
  role?: string;
  email_verified_at?: string | null;
  created_at?: string;
  updated_at?: string;
  nombre?: string;
  apellidos?: string;
  telefono?: string;
  tipo?: 'propietario' | 'cazador' | 'admin' | 'visitante';
  estado?: 'activo' | 'suspendido' | 'inactivo';
  fecha_registro?: string;
  numero_reservas?: number;
  fincas_count?: number;
  nombre_comercial?: string | null;
  whatsapp?: string | null;
}