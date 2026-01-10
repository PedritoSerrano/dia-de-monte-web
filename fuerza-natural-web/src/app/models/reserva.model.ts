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
}
