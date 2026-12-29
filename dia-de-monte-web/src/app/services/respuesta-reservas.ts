import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Reserva } from '../models/reserva';
import { Avisos } from '../shared/avisos/avisos.service';
import { mensajeDeError } from '../utils/errores';
import { nombreCliente } from '../utils/reserva';
import { ReservaService } from './reserva.services';

const HECHO: Record<string, string> = {
  confirmada: 'Reserva aceptada. Le hemos avisado por correo.',
  cancelada: 'Reserva cancelada.',
  completada: 'Reserva marcada como completada.',
};

/** Aceptar, rechazar o completar una reserva: lo mismo desde Inicio, Reservas y Calendario. */
@Injectable({ providedIn: 'root' })
export class RespuestaReservas {
  private reservas = inject(ReservaService);
  private avisos = inject(Avisos);

  readonly guardando = signal(false);

  /** Cambia el estado en la API y en el objeto recibido. Devuelve si se ha hecho. */
  async cambiar(reserva: Reserva, estado: string): Promise<boolean> {
    const persona = nombreCliente(reserva);
    const pendiente = reserva.estado === 'pendiente';

    if (estado === 'cancelada') {
      const seguro = await this.avisos.confirmar(
        pendiente ? `¿Rechazar la reserva de ${persona}?` : `¿Cancelar la reserva de ${persona}?`,
        'Sus plazas quedarán libres y le avisaremos por correo.',
        pendiente ? 'Rechazar' : 'Cancelar reserva',
      );
      if (!seguro) return false;
    }

    this.guardando.set(true);
    try {
      await firstValueFrom(this.reservas.update(reserva.id!, { estado }));
      reserva.estado = estado;
      reserva.cancelada_por = estado === 'cancelada' ? 'finca' : null;
      if (pendiente) this.reservas.pendientes.update((n) => Math.max(0, n - 1));
      this.avisos.decir(HECHO[estado] ?? 'Cambio guardado.');
      return true;
    } catch (err: any) {
      this.avisos.decir(mensajeDeError(err, 'No se ha podido actualizar la reserva. Inténtalo otra vez.'));
      return false;
    } finally {
      this.guardando.set(false);
    }
  }

  /** Apunta lo cobrado hasta ahora. El dinero no pasa por aquí: el organizador lo recibe por su cuenta. */
  async apuntarPago(reserva: Reserva, pagado: number): Promise<boolean> {
    this.guardando.set(true);
    try {
      reserva.pagado = (await firstValueFrom(this.reservas.update(reserva.id!, { pagado: String(pagado) }))).pagado;
      this.avisos.decir('Pago apuntado.');
      return true;
    } catch (err) {
      this.avisos.decir(mensajeDeError(err, 'No se ha podido apuntar el pago.'));
      return false;
    } finally {
      this.guardando.set(false);
    }
  }
}
