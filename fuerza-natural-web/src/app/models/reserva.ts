export interface Reserva {
  id?: number;
  id_evento: number;
  id_usuario: number;
  id_comprobante?: number;
  fecha_reserva: string;
  estado: string;
  metodo_pago: string;
  created_at?: string;
  updated_at?: string;
  // Relaciones cargadas por Laravel (with)
  usuario?: {
    id: number;
    name: string;
    email: string;
    role: string;
    telefono?: string;
  };
  evento?: {
    id: number;
    titulo: string;
    tipo: string;
    precio: number;
    fecha_inicio: string;
    id_finca: number;
  };
}