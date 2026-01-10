export interface Comprovante {
  id?: number;
  reserva_id: number;
  numero_comprovante?: string;
  monto: number;
  metodo_pago?: string;
  estado?: string;
  fecha_pago?: string;
  created_at?: string;
  updated_at?: string;
}
