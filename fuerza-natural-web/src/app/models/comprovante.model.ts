export interface Comprovante {
  id?: number;
  id_reserva: number;
  fecha_emision: string;
  precio: number;
  metodo_pago: string;
  referencia_pago: string;
  archivo?: string;
  estado: string;
  created_at?: string;
  updated_at?: string;
}
