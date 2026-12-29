import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, inject, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { FincaPublica, Jornada, Resena } from '../../models/catalogo';
import { AuthService } from '../../services/auth.services';
import { CatalogoService } from '../../services/catalogo.service';
import { MisReservasService } from '../../services/mis-reservas.service';
import { Avisos } from '../../shared/avisos/avisos.service';
import { Cabecera } from '../../shared/cabecera/cabecera';
import { Compartir } from '../../shared/cabecera/compartir';
import { SITIO } from '../../shared/cabecera/sitio';
import { Foto } from '../../shared/foto/foto';
import { FichaJornada } from '../../shared/jornada/ficha-jornada';
import { MapaFincas } from '../../shared/mapa/mapa-fincas';
import { mensajeDeError } from '../../utils/errores';
import { claveDia, leerDia } from '../../utils/fechas';
import { TipoJornadaPipe } from '../../utils/tipo-jornada';
import { rutaJornada, vistaFinca, vistaJornada } from '../../utils/vista';
import { enlaceWhatsapp } from '../../utils/whatsapp';

/** Ficha pública de una finca, con la reserva al lado. Para enviarla hay que entrar; lo elegido no se pierde. */
@Component({
  selector: 'app-finca',
  imports: [DatePipe, DecimalPipe, FichaJornada, FormsModule, Foto, MapaFincas, RouterLink, TipoJornadaPipe],
  templateUrl: './finca.html',
  styleUrl: './finca.css',
})
export class PaginaFinca implements OnInit {
  readonly id = input.required<string>();
  protected auth = inject(AuthService);
  private catalogo = inject(CatalogoService);
  private misReservas = inject(MisReservasService);
  private avisos = inject(Avisos);
  private router = inject(Router);
  private cabecera = inject(Cabecera);
  private compartir = inject(Compartir);
  private sitio = inject(SITIO);
  private consulta = inject(ActivatedRoute).snapshot.queryParamMap;

  readonly hoy = claveDia(new Date());
  finca: FincaPublica | null = null;
  jornadas: Jornada[] = [];
  resenas: Resena[] = [];
  normas: string[] = [];
  otrasFotos: string[] = [];
  error: string | null = null;

  /** Jornada marcada; 0 es proponer otra fecha. */
  elegida: number | null = null;
  fecha = this.consulta.get('fecha') ?? '';
  tipo = this.consulta.get('tipo') ?? 'monteria';
  personas = Number(this.consulta.get('personas')) || 1;
  notas = this.consulta.get('notas') ?? '';
  guardando = false;
  errorReserva: string | null = null;

  ngOnInit(): void {
    forkJoin({
      finca: this.catalogo.finca(this.id()),
      jornadas: this.catalogo.jornadasDe(this.id()),
      resenas: this.catalogo.resenasDe(this.id()),
    }).subscribe({
      next: ({ finca, jornadas, resenas }) => {
        this.finca = finca;
        this.jornadas = jornadas;
        this.resenas = resenas;
        this.normas = (finca.normas ?? '').split('\n').filter((n) => n.trim());
        this.otrasFotos = (finca.imagenes ?? []).slice(1, 3);
        this.elegida = this.jornadaInicial();
        // Quien envía el enlace de una jornada quiere que se vea esa, no la finca en general.
        const pedida = this.jornada && String(this.elegida) === this.consulta.get('jornada') ? this.jornada : null;
        this.cabecera.poner(pedida ? vistaJornada(finca, pedida, this.sitio) : vistaFinca(finca, jornadas, this.sitio));
      },
      error: (err) => {
        this.error = err.status === 404 ? 'Esta finca ya no está disponible' : 'No se ha podido cargar la finca';
        this.cabecera.fallo(err.status);
      },
    });
  }

  dia = leerDia;

  get jornada(): Jornada | undefined {
    return this.jornadas.find((j) => j.id === this.elegida);
  }

  get maximo(): number {
    return Math.min(30, this.jornada?.plazas_libres ?? this.finca?.capacidad ?? 30);
  }

  get total(): number {
    return Math.max(0, this.personas || 0) * Number(this.jornada?.precio ?? this.finca?.precio_base ?? 0);
  }

  get senal(): number {
    return (this.total * (this.finca?.senal_porcentaje ?? 0)) / 100;
  }

  get textoCancelacion(): string {
    const dias = this.finca?.dias_cancelacion ?? 0;
    if (!this.senal) return 'Puedes cancelar desde Mis reservas.';
    return dias === 0 ? 'Si cancelas, recuperas la señal hasta el mismo día.' : `Si cancelas con ${dias} días o más, recuperas la señal.`;
  }

  /** El mensaje dice de qué jornada se pregunta, para que el organizador no tenga que averiguarlo. */
  get whatsapp(): string | null {
    const f = this.finca!;
    const sobre = this.jornada ? `esta jornada: ${vistaJornada(f, this.jornada, this.sitio).titulo}` : f.nombre;
    return f.organizador.whatsapp && enlaceWhatsapp(f.organizador.whatsapp, `Hola, quería preguntarte por ${sobre}.\n${this.sitio}${this.ruta}`);
  }

  enviarEnlace(): void {
    this.compartir.enlace(this.ruta, this.finca!.nombre);
  }

  private get ruta(): string {
    return this.jornada ? rutaJornada(this.finca!.id, this.jornada.id) : `/finca/${this.finca!.id}`;
  }

  reservar(): void {
    const fecha = this.jornada?.fecha ?? this.fecha;
    const tipo = this.jornada?.tipo ?? this.tipo;
    if (!fecha || !(this.personas >= 1)) {
      this.errorReserva = 'Elige un día y cuántas personas sois.';
      return;
    }

    if (!this.auth.isAuthenticated()) {
      const queryParams = { jornada: this.elegida, personas: this.personas, notas: this.notas || null, ...(this.jornada ? {} : { fecha, tipo }) };
      const volver = this.router.serializeUrl(this.router.createUrlTree(['/finca', this.id()], { queryParams }));
      this.router.navigate(['/entrar'], { queryParams: { volver } });
      return;
    }

    this.guardando = true;
    this.errorReserva = null;
    this.misReservas.crear({ finca_id: this.finca!.id, fecha, tipo_reserva: tipo, numero_personas: this.personas, notas: this.notas }).subscribe({
      next: () => {
        this.avisos.decir('Reserva enviada. Te avisaremos por correo cuando la finca conteste.');
        this.router.navigate(['/mis-reservas']);
      },
      error: (err) => {
        this.guardando = false;
        this.errorReserva = mensajeDeError(err, 'No se ha podido enviar la reserva. Inténtalo otra vez.');
      },
    });
  }

  private jornadaInicial(): number | null {
    const pedida = this.consulta.has('jornada') ? Number(this.consulta.get('jornada')) : null;
    if (pedida === 0 && this.finca?.admite_peticiones) return 0;
    const abiertas = this.jornadas.filter((j) => j.plazas_libres > 0);
    return (abiertas.find((j) => j.id === pedida) ?? abiertas[0])?.id ?? (this.finca?.admite_peticiones ? 0 : null);
  }
}
