import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Subject, catchError, debounceTime, map, of, switchMap } from 'rxjs';
import { EventoService, Revision } from '../../services/evento.services';
import { Avisos } from '../../shared/avisos/avisos.service';
import { descargarTexto } from '../../utils/descargar';
import { mensajeDeError } from '../../utils/errores';
import { claveDia } from '../../utils/fechas';
import { Libro, leerArchivo, leerTexto } from '../../utils/hoja-calculo';
import { FilaTemporada, TITULOS_PLANTILLA, leerTemporada } from '../../utils/temporada';
import { TipoJornadaPipe } from '../../utils/tipo-jornada';

type FilaRevisada = FilaTemporada & { revision?: Revision };

const MAXIMO = 200;

/** Del Excel del organizador a la temporada publicada: leer, revisar y publicar de una vez. */
@Component({
  selector: 'app-importar',
  imports: [FormsModule, RouterLink, TipoJornadaPipe],
  templateUrl: './importar.html',
  styleUrl: './importar.css',
})
export class Importar implements OnInit {
  private eventos = inject(EventoService);
  private avisos = inject(Avisos);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private cambios = new Subject<void>();

  readonly hoy = claveDia(new Date());
  readonly tipos = ['monteria', 'rececho', 'visita'];
  pegado = '';
  filas: FilaRevisada[] = [];
  sinUsar: string[] = [];
  error: string | null = null;
  leyendo = false;
  revisando = false;
  publicando = false;
  /** Para rellenar de una vez las filas que no traen el dato. */
  huecoPrecio: number | null = null;
  huecoPlazas: number | null = null;

  ngOnInit(): void {
    this.cambios.pipe(
      debounceTime(400),
      switchMap(() => {
        const enviadas = this.filas;
        return enviadas.length === 0 ? of(null) : this.eventos.revisarTemporada(enviadas.map(limpia)).pipe(
          map((revisiones) => ({ enviadas, revisiones })),
          catchError((err) => {
            this.error = mensajeDeError(err, 'No se ha podido revisar la lista.');
            return of(null);
          }),
        );
      }),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe((resultado) => {
      this.revisando = false;
      resultado?.enviadas.forEach((fila, i) => (fila.revision = resultado.revisiones[i]));
    });
  }

  async elegirArchivo(entrada: HTMLInputElement): Promise<void> {
    const archivo = entrada.files?.[0];
    entrada.value = '';
    if (archivo) await this.abrir(archivo);
  }

  soltar(suceso: DragEvent): void {
    suceso.preventDefault();
    const archivo = suceso.dataTransfer?.files[0];
    if (archivo) this.abrir(archivo);
  }

  leerPegado(): void {
    this.poner({ hojas: [leerTexto(this.pegado)], desde1904: false });
  }

  cambiar(): void {
    this.revisando = true;
    this.error = null;
    this.cambios.next();
  }

  quitar(fila: FilaRevisada): void {
    this.filas = this.filas.filter((f) => f !== fila);
    this.cambiar();
  }

  rellenar(): void {
    for (const f of this.filas) {
      f.precio ??= this.huecoPrecio;
      f.plazas_max ??= this.huecoPlazas;
    }
    this.cambiar();
  }

  empezar(): void {
    this.filas = [];
    this.error = null;
  }

  descargarPlantilla(): void {
    descargarTexto('temporada.csv', '\uFEFF' + TITULOS_PLANTILLA.join(';') + '\r\n');
  }

  get listas(): FilaRevisada[] {
    return this.filas.filter((f) => f.revision?.estado === 'lista');
  }

  get resumen(): string {
    const cuantas = (n: number) => (n === 1 ? 'una jornada' : `${n} jornadas`);
    const porRevisar = this.filas.filter((f) => f.revision?.estado === 'error').length;
    const fuera = this.filas.filter((f) => f.revision?.estado === 'repetida' || f.revision?.estado === 'pasada').length;
    return [
      this.listas.length ? `${mayuscula(cuantas(this.listas.length))} para publicar.` : 'Todavía no hay ninguna para publicar.',
      porRevisar ? `Te falta completar ${cuantas(porRevisar)}.` : '',
      fuera ? `${mayuscula(cuantas(fuera))} no se ${fuera === 1 ? 'publicará' : 'publicarán'}: está${fuera === 1 ? '' : 'n'} repetida${fuera === 1 ? '' : 's'} o ha${fuera === 1 ? '' : 'n'} pasado.` : '',
    ].filter(Boolean).join(' ');
  }

  get fincasNuevas(): string[] {
    const nombres = new Map(this.listas.filter((f) => f.revision!.finca_nueva).map((f) => [f.finca.trim().toLowerCase(), f.finca.trim()]));
    return [...nombres.values()];
  }

  get faltanPrecios(): boolean {
    return this.filas.some((f) => f.precio === null);
  }

  get faltanPlazas(): boolean {
    return this.filas.some((f) => f.plazas_max === null);
  }

  /** Lo que se ha leído y no tiene columna propia en la tabla. */
  resto(f: FilaTemporada): string {
    const terreno = f.terreno === 'cercado' ? 'Finca cercada' : f.terreno === 'abierto' ? 'Finca abierta' : '';
    return [f.especies?.join(', '), terreno, f.garantia, f.incluye, f.ultimo_resultado, f.detalles].filter(Boolean).join('. ');
  }

  publicar(): void {
    const primera = this.listas.map((f) => f.fecha).sort()[0];
    this.publicando = true;
    this.error = null;
    this.eventos.publicarTemporada(this.listas.map(limpia)).subscribe({
      next: ({ publicadas }) => {
        this.avisos.decir(publicadas === 1 ? 'Jornada publicada.' : `${publicadas} jornadas publicadas.`);
        this.router.navigate(['/calendario'], { queryParams: { desde: primera } });
      },
      error: (err) => {
        this.publicando = false;
        this.cambiar();
        this.error = mensajeDeError(err, 'No se ha podido publicar. No se ha guardado ninguna jornada: vuelve a intentarlo.');
      },
    });
  }

  private async abrir(archivo: File): Promise<void> {
    this.leyendo = true;
    this.error = null;
    try {
      this.poner(await leerArchivo(archivo));
    } catch (e) {
      this.error = (e as Error).message;
    }
    this.leyendo = false;
  }

  private poner(libro: Libro): void {
    // Hay quien pone cada mes en una hoja.
    const temporadas = libro.hojas.map((h) => leerTemporada(h, new Date(), libro.desde1904)).filter((t) => t !== null);
    const filas = temporadas.flatMap((t) => t.filas);
    if (!filas.length) {
      this.error = temporadas.length
        ? 'Hemos encontrado los títulos, pero no hay ninguna jornada debajo.'
        : 'No encontramos las columnas. La primera fila debe tener los títulos y, como mínimo, «Fecha» y «Finca».';
      return;
    }
    if (filas.length > MAXIMO) {
      this.error = `Hay ${filas.length} jornadas y caben ${MAXIMO} de una vez. Divide la lista en dos.`;
      return;
    }
    this.sinUsar = [...new Set(temporadas.flatMap((t) => t.sinUsar))];
    this.filas = filas;
    this.cambiar();
  }
}

function limpia({ revision, ...fila }: FilaRevisada): FilaTemporada {
  return fila;
}

function mayuscula(texto: string): string {
  return texto[0].toUpperCase() + texto.slice(1);
}
