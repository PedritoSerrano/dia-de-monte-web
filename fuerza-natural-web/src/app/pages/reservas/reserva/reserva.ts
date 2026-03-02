import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReservaService } from '../../../services/reserva.services';
import { EventoService } from '../../../services/evento.services';
import { ComprovanteService } from '../../../services/comprovante.services';
import { Reserva as ReservaModel } from '../../../models/reserva';
import { Evento } from '../../../models/evento';
import { Comprovante } from '../../../models/comprovante';

@Component({
  selector: 'app-reserva',
  imports: [CommonModule, FormsModule],
  templateUrl: './reserva.html',
  styleUrl: './reserva.css',
})
export class ReservaComponent implements OnInit {
  reservas: ReservaModel[] = [];
  eventos: Evento[] = [];
  comprobantes: Comprovante[] = [];
  reservaSeleccionada: ReservaModel | null = null;
  nuevaReserva: ReservaModel = {
    id_evento: 0,
    id_usuario: 0,
    fecha_reserva: new Date().toISOString(),
    estado: 'pendiente',
    metodo_pago: 'efectivo'
  };
  loading = false;
  error: string | null = null;
  modoCrear = false;
  filtroTexto = '';
  filtroEstado = '';

  constructor(
    private reservaService: ReservaService,
    private eventoService: EventoService,
    private comprovanteService: ComprovanteService
  ) {}

  ngOnInit(): void {
    this.cargarReservas();
    this.cargarEventos();
    this.cargarComprobantes();
  }

  get totalReservas(): number {
    return this.reservas.length;
  }

  get reservasConfirmadas(): number {
    return this.reservas.filter(r => r.estado === 'confirmada').length;
  }

  get reservasPendientes(): number {
    return this.reservas.filter(r => r.estado === 'pendiente').length;
  }

  get totalIngresos(): number {
    return this.reservas
      .filter(r => r.estado === 'confirmada')
      .reduce((acc, r) => acc + this.obtenerPrecioEvento(r.id_evento), 0);
  }

  get reservasFiltradas(): ReservaModel[] {
    return this.reservas.filter(r => {
      const texto = this.filtroTexto.toLowerCase();
      const matchTexto = !texto ||
        r.id?.toString().includes(texto) ||
        this.obtenerNombreEvento(r.id_evento).toLowerCase().includes(texto) ||
        (r.usuario?.name || '').toLowerCase().includes(texto) ||
        (r.usuario?.email || '').toLowerCase().includes(texto);

      const matchEstado = !this.filtroEstado || r.estado === this.filtroEstado;

      return matchTexto && matchEstado;
    });
  }

  cargarReservas(): void {
    this.loading = true;
    this.error = null;
    this.reservaService.getAll().subscribe({
      next: (data) => {
        this.reservas = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al cargar las reservas';
        this.loading = false;
        console.error(err);
      }
    });
  }

  cargarEventos(): void {
    this.eventoService.getAll().subscribe({
      next: (data) => {
        this.eventos = data;
      },
      error: (err) => {
        console.error('Error al cargar eventos', err);
      }
    });
  }

  cargarComprobantes(): void {
    this.comprovanteService.getAll().subscribe({
      next: (data) => {
        this.comprobantes = data;
      },
      error: (err) => {
        console.error('Error al cargar comprobantes', err);
      }
    });
  }

  verDetalle(id: number): void {
    this.reservaService.getById(id).subscribe({
      next: (data) => {
        this.reservaSeleccionada = data;
      },
      error: (err) => {
        this.error = 'Error al cargar la reserva';
        console.error(err);
      }
    });
  }

  crearReserva(): void {
    this.loading = true;
    this.error = null;

    this.reservaService.create(this.nuevaReserva).subscribe({
      next: (data) => {
        this.cargarReservas();
        this.cerrarFormulario();
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Error al crear la reserva';
        this.loading = false;
        console.error(err);
      }
    });
  }

  actualizarReserva(id: number, reserva: ReservaModel): void {
    this.reservaService.update(id, reserva).subscribe({
      next: (data) => {
        this.cargarReservas();
        this.reservaSeleccionada = null;
      },
      error: (err) => {
        this.error = 'Error al actualizar la reserva';
        console.error(err);
      }
    });
  }

  eliminarReserva(id: number): void {
    if (confirm('¿Estás seguro de eliminar esta reserva?')) {
      this.reservaService.delete(id).subscribe({
        next: () => {
          this.cargarReservas();
        },
        error: (err) => {
          this.error = 'Error al eliminar la reserva';
          console.error(err);
        }
      });
    }
  }

  cambiarEstado(id: number, nuevoEstado: string): void {
    const reserva = this.reservas.find(r => r.id === id);
    if (reserva) {
      reserva.estado = nuevoEstado;
      this.actualizarReserva(id, reserva);
    }
  }

  abrirFormulario(): void {
    this.modoCrear = true;
    this.nuevaReserva = {
      id_evento: 0,
      id_usuario: 0,
      fecha_reserva: new Date().toISOString(),
      estado: 'pendiente',
      metodo_pago: 'efectivo'
    };
  }

  cerrarFormulario(): void {
    this.modoCrear = false;
  }

  obtenerNombreEvento(eventoId: number): string {
    const evento = this.eventos.find(e => e.id === eventoId);
    return evento ? evento.titulo : 'Evento no encontrado';
  }

  obtenerTipoEvento(eventoId: number): string {
    const evento = this.eventos.find(e => e.id === eventoId);
    return evento ? evento.tipo : '-';
  }

  obtenerFechaEvento(eventoId: number): string {
    const evento = this.eventos.find(e => e.id === eventoId);
    return evento ? evento.fecha_inicio : '-';
  }

  obtenerPrecioEvento(eventoId: number): number {
    const evento = this.eventos.find(e => e.id === eventoId);
    return evento ? Number(evento.precio) || 0 : 0;
  }

  obtenerPlazasEvento(eventoId: number): number {
    const evento = this.eventos.find(e => e.id === eventoId);
    return evento ? evento.plazas_max : 0;
  }

  obtenerComprobanteReserva(reservaId: number): Comprovante | undefined {
    return this.comprobantes.find(c => c.id_reserva === reservaId);
  }
}
