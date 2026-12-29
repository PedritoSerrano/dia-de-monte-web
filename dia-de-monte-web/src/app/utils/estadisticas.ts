import { Evento } from '../models/evento';
import { Reserva } from '../models/reserva';

export interface Mes {
  clave: string;
  total: number;
}

/** Solo cuentan como ingreso las reservas confirmadas o ya disfrutadas. */
export function cuentaComoIngreso(reserva: Reserva): boolean {
  return reserva.estado === 'confirmada' || reserva.estado === 'completada';
}

export function sumarIngresos(reservas: Reserva[]): number {
  return reservas.filter(cuentaComoIngreso).reduce((suma, r) => suma + (Number(r.precio_total) || 0), 0);
}

/** Ingresos de los últimos meses, del más antiguo al actual. Un mes sin ingresos vale 0. */
export function ingresosPorMes(reservas: Reserva[], hoy: Date, cuantos = 6): Mes[] {
  return Array.from({ length: cuantos }, (_, i) => {
    const mes = new Date(hoy.getFullYear(), hoy.getMonth() - (cuantos - 1 - i), 1);
    const clave = `${mes.getFullYear()}-${String(mes.getMonth() + 1).padStart(2, '0')}`;
    return { clave, total: sumarIngresos(reservas.filter((r) => r.fecha_reserva?.startsWith(clave))) };
  });
}

/** Variación en %, o null si no hay mes anterior con el que comparar. */
export function variacion(actual: number, anterior: number): number | null {
  return anterior > 0 ? Math.round(((actual - anterior) / anterior) * 100) : null;
}

export function plazasOcupadas(evento: Evento): number {
  return (evento.reservas ?? [])
    .filter((r) => r.estado !== 'cancelada')
    .reduce((suma, r) => suma + (r.numero_personas ?? 1), 0);
}
