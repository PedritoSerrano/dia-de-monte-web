import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Evento } from '../../../models/evento';
import { Finca } from '../../../models/finca';
import { Reserva } from '../../../models/reserva';
import { EventoService } from '../../../services/evento.services';
import { FincaService } from '../../../services/finca.services';
import { ReservaService } from '../../../services/reserva.services';
import { RespuestaReservas } from '../../../services/respuesta-reservas';
import { Foto } from '../../../shared/foto/foto';
import { Mes, cuentaComoIngreso, ingresosPorMes, plazasOcupadas, sumarIngresos, variacion } from '../../../utils/estadisticas';
import { claveDia, dentroDe, diasEntre, leerDia } from '../../../utils/fechas';
import { ClientePipe } from '../../../utils/reserva';
import { TipoJornadaPipe } from '../../../utils/tipo-jornada';

interface FincaPopular {
  finca: Finca;
  reservas: number;
  ingresos: number;
}

interface Jornada {
  evento: Evento;
  libres: number;
}

@Component({
  selector: 'app-dashboard-page',
  imports: [ClientePipe, DatePipe, DecimalPipe, Foto, RouterLink, TipoJornadaPipe],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.css',
})
export class DashboardPage implements OnInit {
  private fincaService = inject(FincaService);
  private reservaService = inject(ReservaService);
  private eventoService = inject(EventoService);
  protected respuesta = inject(RespuestaReservas);

  readonly visibles = 4;
  hoy = new Date();
  loading = true;
  error = false;

  meses: Mes[] = [];
  ingresosMes = 0;
  cambio: number | null = null;
  maximo = 1;
  pendientes: Reserva[] = [];
  fincasActivas = 0;
  plazas = { ocupadas: 0, total: 0 };
  populares: FincaPopular[] = [];
  jornadas: Jornada[] = [];

  private fincas: Finca[] = [];
  private reservas: Reserva[] = [];
  private eventos: Evento[] = [];

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.loading = true;
    this.error = false;

    forkJoin({
      fincas: this.fincaService.getAll(),
      reservas: this.reservaService.getAll(),
      eventos: this.eventoService.getAll(),
    }).subscribe({
      next: ({ fincas, reservas, eventos }) => {
        this.fincas = fincas;
        this.reservas = reservas;
        this.eventos = eventos;
        this.calcular();
        this.loading = false;
      },
      error: () => {
        this.error = true;
        this.loading = false;
      },
    });
  }

  get titular(): string {
    const n = this.pendientes.length;
    if (n === 0) return 'Todas las reservas están respondidas';
    return n === 1 ? 'Una reserva espera respuesta' : `${n} reservas esperan respuesta`;
  }

  get espera(): string {
    if (!this.pendientes.length) return 'Cuando llegue una nueva, la verás aquí.';
    const dias = Math.max(...this.pendientes.map((r) => diasEntre(leerDia(r.fecha_reserva), this.hoy)));
    if (dias <= 0) return 'Han llegado hoy.';
    return dias === 1 ? 'La más antigua llegó ayer.' : `La más antigua lleva ${dias} días sin contestar.`;
  }

  cuando(evento: Evento): string {
    return dentroDe(diasEntre(this.hoy, leerDia(evento.fecha_inicio)));
  }

  quedan(libres: number): string {
    return libres === 0 ? 'Completa' : libres === 1 ? 'Queda una plaza' : `Quedan ${libres} plazas`;
  }

  async responder(reserva: Reserva, estado: string): Promise<void> {
    if (!(await this.respuesta.cambiar(reserva, estado))) return;

    // Los eventos traen su propia copia de cada reserva: se actualiza para que cuadren las plazas.
    const copia = this.eventos.flatMap((e) => e.reservas ?? []).find((r) => r.id === reserva.id);
    if (copia) copia.estado = estado;
    this.calcular();
  }

  private calcular(): void {
    this.meses = ingresosPorMes(this.reservas, this.hoy);
    this.maximo = Math.max(1, ...this.meses.map((m) => m.total));
    this.ingresosMes = this.meses[this.meses.length - 1].total;
    this.cambio = variacion(this.ingresosMes, this.meses[this.meses.length - 2].total);
    this.fincasActivas = this.fincas.filter((f) => f.estado === 'activa').length;
    this.populares = this.calcularPopulares();

    // Primero las jornadas más cercanas: son las que antes hay que contestar.
    this.pendientes = this.reservas
      .filter((r) => r.estado === 'pendiente')
      .sort((a, b) => (a.evento?.fecha_inicio ?? '').localeCompare(b.evento?.fecha_inicio ?? ''));

    const futuras = this.eventos
      .filter((e) => e.estado === 'activo' && e.fecha_inicio.slice(0, 10) >= claveDia(this.hoy))
      .sort((a, b) => a.fecha_inicio.localeCompare(b.fecha_inicio));
    this.plazas = {
      ocupadas: futuras.reduce((suma, e) => suma + plazasOcupadas(e), 0),
      total: futuras.reduce((suma, e) => suma + e.plazas_max, 0),
    };
    this.jornadas = futuras.slice(0, 5).map((evento) => ({ evento, libres: Math.max(0, evento.plazas_max - plazasOcupadas(evento)) }));
  }

  private calcularPopulares(): FincaPopular[] {
    return this.fincas
      .map((finca) => {
        const suyas = this.reservas.filter((r) => r.evento?.id_finca === finca.id && cuentaComoIngreso(r));
        return { finca, reservas: suyas.length, ingresos: sumarIngresos(suyas) };
      })
      .filter((f) => f.reservas > 0)
      .sort((a, b) => b.ingresos - a.ingresos)
      .slice(0, 5);
  }
}
