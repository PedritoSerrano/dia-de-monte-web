import { DatePipe, DecimalPipe, TitleCasePipe } from '@angular/common';
import { Component, DestroyRef, ElementRef, Injector, OnInit, afterNextRender, inject, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Evento, Ficha } from '../../models/evento';
import { Finca } from '../../models/finca';
import { Reserva } from '../../models/reserva';
import { EventoService } from '../../services/evento.services';
import { FincaService } from '../../services/finca.services';
import { ReservaService } from '../../services/reserva.services';
import { RespuestaReservas } from '../../services/respuesta-reservas';
import { Avisos } from '../../shared/avisos/avisos.service';
import { Compartir } from '../../shared/cabecera/compartir';
import { Foto } from '../../shared/foto/foto';
import { FichaJornada } from '../../shared/jornada/ficha-jornada';
import { Ventana } from '../../shared/ventana/ventana';
import { Fila, lunes, montarCalendario } from '../../utils/calendario';
import { plazasOcupadas } from '../../utils/estadisticas';
import { mensajeDeError } from '../../utils/errores';
import { claveDia, diasEntre, leerDia, sumarDias } from '../../utils/fechas';
import { ClientePipe } from '../../utils/reserva';
import { TipoJornadaPipe } from '../../utils/tipo-jornada';
import { rutaJornada } from '../../utils/vista';

interface NuevaJornada extends Ficha {
  id_finca: number | null;
  tipo: string;
  fecha: string;
  precio: number;
  plazas_max: number;
  especies: string[];
  detalles: string | null;
  /** Solo al editar. */
  id?: number;
  conReservas?: boolean;
}

const SIN_FICHA = { especies: [], cupo: null, terreno: null, garantia: null, incluye: null, ultimo_resultado: null, detalles: null };

@Component({
  selector: 'app-calendario',
  imports: [ClientePipe, DatePipe, DecimalPipe, FichaJornada, FormsModule, Foto, RouterLink, TipoJornadaPipe, TitleCasePipe, Ventana],
  providers: [TipoJornadaPipe],
  templateUrl: './calendario.html',
  styleUrl: './calendario.css',
})
export class Calendario implements OnInit {
  private fincaService = inject(FincaService);
  private eventoService = inject(EventoService);
  private reservaService = inject(ReservaService);
  private avisos = inject(Avisos);
  private compartir = inject(Compartir);
  private nombreTipo = inject(TipoJornadaPipe);
  private injector = inject(Injector);
  private destroyRef = inject(DestroyRef);
  private plan = viewChild<ElementRef<HTMLElement>>('plan');
  protected respuesta = inject(RespuestaReservas);

  readonly dias = 42;
  readonly tipos = ['monteria', 'rececho', 'visita'];
  readonly hoy = new Date();
  readonly claveHoy = claveDia(this.hoy);

  // Al llegar de cargar la temporada se abre donde empieza.
  private desde = inject(ActivatedRoute).snapshot.queryParamMap.get('desde');
  inicio = lunes(this.desde ? leerDia(this.desde) : this.hoy);
  semanas: Date[] = [];
  columnaHoy = 0;
  filas: Fila[] = [];
  fincas: Finca[] = [];
  elegida: Evento | null = null;
  nueva: NuevaJornada | null = null;
  loading = true;
  guardando = false;
  error = false;
  errorNueva: string | null = null;
  /** Las que se pueden marcar en la jornada abierta. */
  especiesFinca: string[] = [];

  private eventos: Evento[] = [];
  private reservas: Reserva[] = [];

  ngOnInit(): void {
    this.cargar();
  }

  cargar(elegir?: number): void {
    this.error = false;
    forkJoin({
      fincas: this.fincaService.getAll(),
      eventos: this.eventoService.getAll(),
      reservas: this.reservaService.getAll(),
    }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: ({ fincas, eventos, reservas }) => {
        this.fincas = fincas;
        this.eventos = eventos.sort((a, b) => a.fecha_inicio.localeCompare(b.fecha_inicio));
        this.reservas = reservas;
        // De entrada se abre lo más urgente: la primera jornada con alguna reserva sin responder.
        const futuras = this.eventos.filter((e) => e.fecha_inicio.slice(0, 10) >= this.claveHoy);
        this.elegida = this.eventos.find((e) => e.id === elegir)
          ?? futuras.find((e) => this.sinResponder(e)) ?? futuras[0] ?? null;
        this.montar();
        this.loading = false;
        afterNextRender(() => this.irAHoy(), { injector: this.injector });
      },
      error: () => {
        this.error = true;
        this.loading = false;
      },
    });
  }

  mover(semanas: number): void {
    this.inicio = semanas === 0 ? lunes(this.hoy) : sumarDias(this.inicio, semanas * 7);
    this.montar();
  }

  get fin(): Date {
    return sumarDias(this.inicio, this.dias - 1);
  }

  reservasDe(evento: Evento): Reserva[] {
    return this.reservas.filter((r) => r.id_evento === evento.id && r.estado !== 'cancelada');
  }

  sinResponder(evento: Evento): number {
    return this.reservasDe(evento).filter((r) => r.estado === 'pendiente').length;
  }

  libres(evento: Evento): string {
    const n = Math.max(0, evento.plazas_max - plazasOcupadas(evento));
    return n === 0 ? 'Está completa.' : n === 1 ? 'Queda una plaza libre.' : `Quedan ${n} plazas libres.`;
  }

  async responder(reserva: Reserva, estado: string): Promise<void> {
    if (!(await this.respuesta.cambiar(reserva, estado))) return;

    const copia = this.eventos.flatMap((e) => e.reservas ?? []).find((r) => r.id === reserva.id);
    if (copia) copia.estado = estado;
    this.montar();
  }

  /** Pulsar en un día vacío abre la ventana con la finca y la fecha ya puestas. */
  pulsarDia(suceso: MouseEvent, finca: Finca): void {
    const fila = suceso.currentTarget as HTMLElement;
    if (suceso.target !== fila) return;

    const dia = Math.floor(((suceso.clientX - fila.getBoundingClientRect().left) / fila.offsetWidth) * this.dias);
    const fecha = claveDia(sumarDias(this.inicio, dia));
    if (fecha >= this.claveHoy) this.abrirNueva(finca, fecha);
  }

  abrirNueva(finca?: Finca, fecha = ''): void {
    this.errorNueva = null;
    this.nueva = { id_finca: finca?.id ?? null, tipo: 'monteria', fecha, precio: 0, plazas_max: 10, ...SIN_FICHA };
    this.usarDatosDeFinca();
  }

  usarDatosDeFinca(): void {
    const finca = this.fincas.find((f) => f.id === this.nueva?.id_finca);
    if (!finca || !this.nueva) return;
    this.especiesFinca = finca.especies ?? [];
    this.nueva.especies = [...this.especiesFinca];
    if (this.nueva.id) return;
    this.nueva.precio = Number(finca.precio_base) || 0;
    this.nueva.plazas_max = finca.capacidad || 10;
  }

  guardarNueva(): void {
    const n = this.nueva;
    const finca = this.fincas.find((f) => f.id === n?.id_finca);
    if (!n || !finca || !n.fecha) {
      this.errorNueva = 'Elige una finca y una fecha.';
      return;
    }
    if (n.tipo !== 'visita' && this.especiesFinca.length && !n.especies.length) {
      this.errorNueva = 'Marca al menos una especie.';
      return;
    }

    const titulo = `${this.nombreTipo.transform(n.tipo)} en ${finca.nombre}`;
    this.guardando = true;
    this.errorNueva = null;
    const datos = {
      precio: n.precio, plazas_max: n.plazas_max, titulo, descripcion: n.detalles?.trim() || null,
      cupo: n.cupo, terreno: n.terreno, garantia: n.garantia, incluye: n.incluye, ultimo_resultado: n.ultimo_resultado,
      // Todas es lo mismo que no elegir: así, si la finca añade una especie, también sale.
      especies: n.especies.join() === (finca.especies ?? []).join() ? null : n.especies,
    };
    const fijos = { id_finca: finca.id!, tipo: n.tipo, fecha_inicio: n.fecha, fecha_fin: n.fecha };
    // Con reservas hechas solo se envía lo que se puede cambiar.
    const peticion = n.id
      ? this.eventoService.update(n.id, n.conReservas ? datos : { ...datos, ...fijos })
      : this.eventoService.create({ ...datos, ...fijos, estado: 'activo' });
    peticion.subscribe({
      next: (evento) => {
        this.guardando = false;
        this.nueva = null;
        this.avisos.decir(n.id ? 'Jornada actualizada.' : 'Jornada añadida.');
        const dia = diasEntre(this.inicio, leerDia(n.fecha));
        if (dia < 0 || dia >= this.dias) this.inicio = lunes(leerDia(n.fecha));
        this.cargar(evento.id);
      },
      error: (err) => {
        this.errorNueva = mensajeDeError(err, 'No se ha podido guardar la jornada.');
        this.guardando = false;
      },
    });
  }

  enviarEnlace(e: Evento): void {
    this.compartir.enlace(rutaJornada(e.id_finca, e.id!), `${this.nombreTipo.transform(e.tipo)} en ${e.finca?.nombre}`);
  }

  abrirCambio(evento: Evento): void {
    this.errorNueva = null;
    const especies = this.fincas.find((f) => f.id === evento.id_finca)?.especies ?? [];
    this.especiesFinca = [...new Set([...especies, ...(evento.especies ?? [])])];
    this.nueva = {
      especies: [...(evento.especies ?? especies)], cupo: evento.cupo ?? null, terreno: evento.terreno ?? null, garantia: evento.garantia ?? null,
      incluye: evento.incluye ?? null, ultimo_resultado: evento.ultimo_resultado ?? null, detalles: evento.descripcion === evento.titulo ? null : evento.descripcion,
      id: evento.id, id_finca: evento.id_finca, tipo: evento.tipo, fecha: evento.fecha_inicio.slice(0, 10),
      precio: Number(evento.precio), plazas_max: evento.plazas_max, conReservas: plazasOcupadas(evento) > 0,
    };
  }

  /** Siempre en el orden de la finca: así marcar y desmarcar no cuenta como un cambio. */
  marcar(especie: string, si: boolean): void {
    const n = this.nueva!;
    n.especies = this.especiesFinca.filter((e) => (e === especie ? si : n.especies.includes(e)));
  }

  async cancelar(evento: Evento): Promise<void> {
    const n = this.reservasDe(evento).length;
    const texto = n === 0 ? 'Dejará de verse en la web y en la app.'
      : `Se ${n === 1 ? 'cancelará su reserva' : `cancelarán sus ${n} reservas`} y avisaremos por correo. No se puede deshacer.`;
    if (!(await this.avisos.confirmar('¿Cancelar esta jornada?', texto, 'Cancelar jornada'))) return;

    this.eventoService.cancelar(evento.id!).subscribe({
      next: () => {
        this.avisos.decir('Jornada cancelada.');
        this.cargar();
      },
      error: (err) => this.avisos.decir(mensajeDeError(err, 'No se ha podido cancelar la jornada.')),
    });
  }

  /** En pantallas estrechas el calendario se desplaza: se empieza en hoy y no en el lunes. */
  private irAHoy(): void {
    const plan = this.plan()?.nativeElement;
    const dias = plan?.querySelector<HTMLElement>('.dias');
    if (plan && dias && this.columnaHoy >= 0) plan.scrollLeft = (this.columnaHoy / this.dias) * dias.offsetWidth;
  }

  private montar(): void {
    this.semanas = Array.from({ length: this.dias / 7 }, (_, i) => sumarDias(this.inicio, i * 7));
    this.columnaHoy = diasEntre(this.inicio, this.hoy);
    this.filas = montarCalendario(this.fincas, this.eventos, this.inicio, this.dias);
  }
}
