import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Jornada, Organizador } from '../../models/catalogo';
import { CatalogoService } from '../../services/catalogo.service';
import { Cabecera } from '../../shared/cabecera/cabecera';
import { leerDia } from '../../utils/fechas';
import { diasDelMes, sumarMeses } from '../../utils/mes';
import { TipoJornadaPipe } from '../../utils/tipo-jornada';
import { vistaOrganizador } from '../../utils/vista';
import { enlaceWhatsapp } from '../../utils/whatsapp';

/**
 * El calendario de un organizador dentro de su propia web, en un <iframe>.
 * Todos los enlaces abren otra pestaña: reservar pide entrar en la cuenta y eso no se hace dentro de otra página.
 */
@Component({
  selector: 'app-insertar',
  imports: [DatePipe, DecimalPipe, RouterLink, TipoJornadaPipe],
  templateUrl: './insertar.html',
  styleUrl: './insertar.css',
})
export class Insertar implements OnInit {
  readonly id = input.required<string>();
  private catalogo = inject(CatalogoService);
  private cabecera = inject(Cabecera);

  protected readonly semana = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  protected organizador: Organizador | null = null;
  protected error: string | null = null;
  protected whatsapp: string | null = null;

  protected mes = '';
  protected dias: { dia: string | null; jornadas: Jornada[] }[] = [];
  protected delMes: Jornada[] = [];
  /** Día pulsado: la lista enseña solo sus jornadas. */
  protected dia: string | null = null;
  protected leer = leerDia;

  ngOnInit(): void {
    this.catalogo.organizador(this.id()).subscribe({
      next: (o) => {
        this.organizador = o;
        this.whatsapp = o.whatsapp && enlaceWhatsapp(o.whatsapp, 'Hola, he visto tus jornadas en tu web y quería preguntarte una cosa.');
        this.cabecera.poner(vistaOrganizador(o));
        if (o.jornadas.length) this.verMes(this.primero);
      },
      error: (err) => {
        this.error = err.status === 404 ? 'Este calendario ya no está disponible.' : 'No se ha podido cargar el calendario.';
        this.cabecera.fallo(err.status);
      },
    });
  }

  protected get primero(): string {
    return this.organizador!.jornadas[0].fecha.slice(0, 7);
  }

  protected get ultimo(): string {
    return this.organizador!.jornadas.at(-1)!.fecha.slice(0, 7);
  }

  protected get lista(): Jornada[] {
    return this.dia ? this.delMes.filter((j) => j.fecha.startsWith(this.dia!)) : this.delMes;
  }

  protected cambiarMes(n: number): void {
    this.verMes(sumarMeses(this.mes, n));
  }

  protected elegir(dia: string): void {
    this.dia = this.dia === dia ? null : dia;
  }

  /** Solo los tipos que tiene este organizador, para no explicar colores que no salen. */
  protected get tipos(): string[] {
    return [...new Set(this.organizador!.jornadas.map((j) => j.tipo))];
  }

  protected get hayCompletas(): boolean {
    return this.organizador!.jornadas.some((j) => !j.plazas_libres);
  }

  protected hayPlaza = (jornadas: Jornada[]) => jornadas.some((j) => j.plazas_libres > 0);

  protected plazas(libres: number): string {
    return libres === 0 ? 'Completa' : libres === 1 ? 'Queda una plaza' : `Quedan ${libres} plazas`;
  }

  private verMes(mes: string): void {
    this.mes = mes;
    this.dia = null;
    this.delMes = this.organizador!.jornadas.filter((j) => j.fecha.startsWith(mes));
    this.dias = diasDelMes(mes).map((dia) => ({ dia, jornadas: dia ? this.delMes.filter((j) => j.fecha.startsWith(dia)) : [] }));
  }
}
