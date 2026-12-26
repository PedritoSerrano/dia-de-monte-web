import { Pipe, PipeTransform } from '@angular/core';
import { Reserva } from '../models/reserva';

/** Quién viene: la cuenta que reservó o, si la apuntó el organizador, el nombre que escribió. */
export function nombreCliente(reserva: Reserva): string {
  const cuenta = [reserva.usuario?.name, reserva.usuario?.apellidos].filter(Boolean).join(' ');
  return cuenta || reserva.nombre_cliente || 'Cliente';
}

@Pipe({ name: 'cliente' })
export class ClientePipe implements PipeTransform {
  transform = nombreCliente;
}

export type Pago = 'sin-senal' | 'falta-senal' | 'senal' | 'pagada' | 'devolver';

/** En qué punto está el dinero. En una reserva cancelada, lo cobrado queda por aclarar. */
export function estadoPago(reserva: Reserva): Pago {
  const pagado = Number(reserva.pagado) || 0;
  const senal = Number(reserva.senal) || 0;
  if (reserva.estado === 'cancelada') return pagado > 0 ? 'devolver' : 'sin-senal';
  if (pagado > 0 && pagado >= Number(reserva.precio_total)) return 'pagada';
  if (pagado > 0 && pagado >= senal) return 'senal';
  return senal > 0 ? 'falta-senal' : 'sin-senal';
}
