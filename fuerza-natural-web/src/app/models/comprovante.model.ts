export interface Comprovante {
  id?: number;
  id_reserva: number;
  fecha_emisión: string;
  precio: number;
  método_pago: string;
  referencia_pago: string;
  archivo?: string;
  estado: string;
  created_at?: string;
  updated_at?: string;
}
