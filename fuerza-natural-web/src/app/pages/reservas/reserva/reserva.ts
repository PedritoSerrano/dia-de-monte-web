import { DatePipe, DecimalPipe, TitleCasePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Evento } from '../../../models/evento';
import { Reserva as ReservaModel } from '../../../models/reserva';
import { EventoService } from '../../../services/evento.services';
import { ReservaService } from '../../../services/reserva.services';
import { RespuestaReservas } from '../../../services/respuesta-reservas';
import { Avisos } from '../../../shared/avisos/avisos.service';
import { Foto } from '../../../shared/foto/foto';
import { Ventana } from '../../../shared/ventana/ventana';
import { cuentaComoIngreso, plazasOcupadas, sumarIngresos } from '../../../utils/estadisticas';
import { mensajeDeError } from '../../../utils/errores';
import { claveDia } from '../../../utils/fechas';
import { ClientePipe, estadoPago, nombreCliente } from '../../../utils/reserva';
import { TipoJornadaPipe } from '../../../utils/tipo-jornada';

@Component({
  selector: 'app-reserva',
  imports: [ClientePipe, DatePipe, DecimalPipe, FormsModule, Foto, TipoJornadaPipe, TitleCasePipe, Ventana],
  templateUrl: './reserva.html',
  styleUrl: './reserva.css',
})
export class ReservaComponent implements OnInit {
  private reservaService = inject(ReservaService);
  private eventoService = inject(EventoService);
  private avisos = inject(Avisos);
  protected respuesta = inject(RespuestaReservas);

  readonly filtros = [
    { valor: '', texto: 'Todas' },
    { valor: 'pendiente', texto: 'Pendientes' },
    { valor: 'confirmada', texto: 'Confirmadas' },
    { valor: 'completada', texto: 'Completadas' },
    { valor: 'cancelada', texto: 'Canceladas' },
  ];

  reservas: ReservaModel[] = [];
  jornadas: { evento: Evento; libres: number }[] | null = null;
  nueva: Partial<ReservaModel> | null = null;
  errorNueva: string | null = null;
  guardando = false;
  pagado = 0;
  seleccionada: ReservaModel | null = null;
  loading = true;
  error: string | null = null;
  filtroTexto = '';
  filtroEstado = inject(ActivatedRoute).snapshot.queryParamMap.get('estado') ?? '';

  ngOnInit(): void {
    this.cargarReservas();
  }

  get totalIngresos(): number {
    return sumarIngresos(this.reservas);
  }

  get totalCobrado(): number {
    return this.reservas.reduce((suma, r) => suma + (cuentaComoIngreso(r) ? Number(r.pagado) : 0), 0);
  }

  textoPago(reserva: ReservaModel): string {
    if (reserva.estado === 'pendiente') return '';
    return { 'sin-senal': '', 'falta-senal': 'falta la señal', senal: 'señal recibida', pagada: 'pagada', devolver: 'hay dinero cobrado' }[estadoPago(reserva)];
  }

  celebrada(reserva: ReservaModel): boolean {
    return (reserva.evento?.fecha_inicio ?? '').slice(0, 10) <= claveDia(new Date());
  }

  abrir(reserva: ReservaModel): void {
    this.pagado = Number(reserva.pagado) || 0;
    this.seleccionada = reserva;
  }

  async guardarPago(reserva: ReservaModel): Promise<void> {
    // El aviso sale detrás de la ventana: se cierra antes.
    this.seleccionada = null;
    await this.respuesta.apuntarPago(reserva, this.pagado || 0);
  }

  abrirNueva(): void {
    this.errorNueva = null;
    this.nueva = { id_evento: 0, nombre_cliente: '', numero_personas: 1, telefono_cliente: '', email_cliente: '' };
    this.eventoService.getAll().subscribe({
      next: (eventos) => (this.jornadas = eventos
        .filter((e) => e.estado === 'activo' && e.fecha_inicio.slice(0, 10) >= claveDia(new Date()))
        .map((evento) => ({ evento, libres: evento.plazas_max - plazasOcupadas(evento) }))
        .filter((j) => j.libres > 0)
        .sort((a, b) => a.evento.fecha_inicio.localeCompare(b.evento.fecha_inicio))),
      error: () => (this.errorNueva = 'No se han podido cargar las jornadas.'),
    });
  }

  guardarNueva(): void {
    const n = this.nueva;
    if (!n?.id_evento || !n.nombre_cliente?.trim()) {
      this.errorNueva = 'Elige una jornada y escribe el nombre.';
      return;
    }

    this.guardando = true;
    this.reservaService.create({ ...n, telefono_cliente: n.telefono_cliente || null, email_cliente: n.email_cliente || null }).subscribe({
      next: () => {
        this.guardando = false;
        this.nueva = null;
        this.avisos.decir('Reserva apuntada.');
        this.cargarReservas();
      },
      error: (err) => {
        this.guardando = false;
        this.errorNueva = mensajeDeError(err, 'No se ha podido apuntar la reserva.');
      },
    });
  }

  get reservasFiltradas(): ReservaModel[] {
    const texto = this.filtroTexto.trim().toLowerCase();

    return this.reservas.filter((r) => {
      const campos = [`r${r.id}`, r.evento?.titulo, r.evento?.finca?.nombre, nombreCliente(r), r.usuario?.email, r.telefono_cliente];
      return (!this.filtroEstado || r.estado === this.filtroEstado)
        && (!texto || campos.some((c) => c?.toLowerCase().includes(texto)));
    });
  }

  contar(estado: string): number {
    return estado ? this.reservas.filter((r) => r.estado === estado).length : this.reservas.length;
  }

  cargarReservas(): void {
    this.loading = true;
    this.error = null;
    this.reservaService.getAll().subscribe({
      next: (reservas) => {
        this.reservas = reservas.sort((a, b) => (b.id ?? 0) - (a.id ?? 0));
        this.loading = false;
      },
      error: () => {
        this.error = 'No se han podido cargar las reservas.';
        this.loading = false;
      },
    });
  }

  async cambiarEstado(reserva: ReservaModel, estado: string): Promise<void> {
    // La ficha se cierra antes: la pregunta de confirmación ocupa su lugar.
    this.seleccionada = null;
    await this.respuesta.cambiar(reserva, estado);
  }
}
