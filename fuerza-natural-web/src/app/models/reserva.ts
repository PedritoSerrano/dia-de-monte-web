import { Evento } from './evento';

export interface Asistente {
  nombre: string;
  documento?: string | null;
  licencia?: string | null;
  seguro?: string | null;
}

export interface Reserva {
  id?: number;
  id_evento: number;
  id_usuario?: number | null;
  id_comprobante?: number;
  fecha_reserva: string;
  estado: string;
  metodo_pago: string;
  numero_personas?: number;
  notas?: string | null;
  precio_total?: string;
  senal?: string;
  pagado?: string;
  cancelable_hasta?: string | null;
  cancelada_por?: 'finca' | 'cliente' | null;
  cancelada_en?: string | null;
  nombre_cliente?: string | null;
  email_cliente?: string | null;
  telefono_cliente?: string | null;
  puestos?: string[] | null;
  created_at?: string;
  updated_at?: string;
  usuario?: {
    id: number;
    name: string;
    apellidos?: string | null;
    email: string;
    role: string;
    telefono?: string;
  } | null;
  evento?: {
    id: number;
    titulo: string;
    tipo: string;
    precio: number;
    fecha_inicio: string;
    id_finca: number;
    finca?: { id: number; nombre: string; ubicacion?: string; imagenes?: string[] | null; latitud?: number | null; longitud?: number | null };
  };
}

/** La reserva tal como la ve quien la hizo. */
export interface MiReserva extends Reserva {
  asistentes: Asistente[] | null;
  instrucciones_pago: string | null;
  contacto: { nombre: string; telefono: string | null } | null;
  valoraciones_count: number;
}

export interface ListaAsistentes {
  evento: Evento;
  reservas: {
    id: number;
    cliente: string;
    telefono: string | null;
    personas: number;
    precio_total: string;
    pagado: string;
    asistentes: Asistente[];
    puestos: string[];
  }[];
}
