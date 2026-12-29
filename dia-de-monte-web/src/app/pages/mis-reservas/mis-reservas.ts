import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Asistente, MiReserva } from '../../models/reserva';
import { MisReservasService } from '../../services/mis-reservas.service';
import { Avisos } from '../../shared/avisos/avisos.service';
import { Foto } from '../../shared/foto/foto';
import { Ventana } from '../../shared/ventana/ventana';
import { mensajeDeError } from '../../utils/errores';
import { claveDia, leerDia } from '../../utils/fechas';
import { estadoPago } from '../../utils/reserva';
import { TipoJornadaPipe } from '../../utils/tipo-jornada';

@Component({
  selector: 'app-mis-reservas',
  imports: [DatePipe, DecimalPipe, FormsModule, Foto, RouterLink, TipoJornadaPipe, Ventana],
  templateUrl: './mis-reservas.html',
  styleUrl: './mis-reservas.css',
})
export class MisReservas implements OnInit {
  private servicio = inject(MisReservasService);
  private avisos = inject(Avisos);

  readonly hoy = claveDia(new Date());
  readonly estados: Record<string, string> = { pendiente: 'Esperando respuesta', confirmada: 'Confirmada', cancelada: 'Cancelada', completada: 'Celebrada' };
  grupos: { titulo: string; reservas: MiReserva[] }[] = [];
  total = 0;
  loading = true;
  error = false;
  guardando = false;
  errorVentana: string | null = null;
  enAsistentes: MiReserva | null = null;
  personas: Asistente[] = [];
  enResena: MiReserva | null = null;
  nota = 5;
  comentario = '';

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.error = false;
    this.servicio.getAll().subscribe({
      next: (reservas) => {
        const dia = (r: MiReserva) => r.evento?.fecha_inicio ?? '';
        this.total = reservas.length;
        this.grupos = [
          { titulo: 'Próximas', reservas: reservas.filter((r) => this.viva(r)).sort((a, b) => dia(a).localeCompare(dia(b))) },
          { titulo: 'Anteriores', reservas: reservas.filter((r) => !this.viva(r)).sort((a, b) => dia(b).localeCompare(dia(a))) },
        ];
        this.loading = false;
      },
      error: () => {
        this.error = true;
        this.loading = false;
      },
    });
  }

  viva(r: MiReserva): boolean {
    return (r.estado === 'pendiente' || r.estado === 'confirmada') && (r.evento?.fecha_inicio ?? '').slice(0, 10) >= this.hoy;
  }

  debeSenal(r: MiReserva): boolean {
    return estadoPago(r) === 'falta-senal';
  }

  completos(r: MiReserva): number {
    return (r.asistentes ?? []).filter((a) => a.nombre && a.documento && (!this.caza(r) || (a.licencia && a.seguro))).length;
  }

  /** En una visita no se caza: no hacen falta licencia ni seguro. */
  caza(r: MiReserva): boolean {
    return r.evento?.tipo !== 'visita';
  }

  explicacion(r: MiReserva): string {
    if (r.estado === 'pendiente') return this.viva(r) ? 'La finca aún no ha contestado. Te avisaremos por correo.' : 'La finca no llegó a contestar.';
    if (r.estado === 'cancelada') return r.cancelada_por === 'cliente' ? 'La cancelaste tú.' : 'La canceló la finca.';
    if (r.estado === 'confirmada' && this.viva(r) && r.cancelable_hasta && Number(r.senal)) {
      return this.aTiempo(r) ? `Puedes cancelar sin perder la señal hasta el ${this.fecha(r.cancelable_hasta)}.` : 'Ya ha pasado el plazo para cancelar sin perder la señal.';
    }
    return '';
  }

  async cancelar(r: MiReserva): Promise<void> {
    const pagado = Number(r.pagado) || 0;
    const texto = !pagado ? 'Tus plazas quedarán libres y avisaremos a la finca.'
      : this.aTiempo(r) ? `Estás en plazo: la finca tiene que devolverte los ${pagado} € que has pagado.`
      : `Ha pasado el plazo: según las condiciones de la finca, puedes perder los ${pagado} € que has pagado.`;
    if (!(await this.avisos.confirmar('¿Cancelar esta reserva?', texto, 'Cancelar reserva'))) return;

    this.servicio.cancelar(r.id!).subscribe({
      next: () => {
        this.avisos.decir('Reserva cancelada.');
        this.cargar();
      },
      error: (err) => this.avisos.decir(mensajeDeError(err, 'No se ha podido cancelar la reserva.')),
    });
  }

  abrirAsistentes(r: MiReserva): void {
    this.errorVentana = null;
    this.personas = Array.from({ length: r.numero_personas ?? 1 }, (_, i) => ({ nombre: '', documento: '', licencia: '', seguro: '', ...r.asistentes?.[i] }));
    this.enAsistentes = r;
  }

  guardarAsistentes(): void {
    // Los que están en blanco del final no se envían; uno a medias tiene que llevar nombre.
    const rellenos = this.personas.filter((a) => a.nombre.trim() || a.documento || a.licencia || a.seguro);
    if (rellenos.some((a) => !a.nombre.trim())) {
      this.errorVentana = 'Escribe el nombre de cada persona.';
      return;
    }

    this.guardar(this.servicio.guardarAsistentes(this.enAsistentes!.id!, rellenos), 'Datos guardados.');
  }

  valorar(r: MiReserva): void {
    this.errorVentana = null;
    this.nota = 5;
    this.comentario = '';
    this.enResena = r;
  }

  guardarResena(): void {
    this.guardar(this.servicio.valorar(this.enResena!.id!, this.nota, this.comentario.trim()), 'Reseña publicada.');
  }

  private guardar(peticion: ReturnType<MisReservasService['valorar']>, hecho: string): void {
    this.guardando = true;
    this.errorVentana = null;
    peticion.subscribe({
      next: () => {
        this.guardando = false;
        this.enAsistentes = this.enResena = null;
        this.avisos.decir(hecho);
        this.cargar();
      },
      error: (err) => {
        this.guardando = false;
        this.errorVentana = mensajeDeError(err, 'No se ha podido guardar. Inténtalo otra vez.');
      },
    });
  }

  private aTiempo(r: MiReserva): boolean {
    return (r.cancelable_hasta ?? '').slice(0, 10) >= this.hoy;
  }

  private fecha(dia: string): string {
    return leerDia(dia).toLocaleDateString('es', { day: 'numeric', month: 'long' });
  }
}
