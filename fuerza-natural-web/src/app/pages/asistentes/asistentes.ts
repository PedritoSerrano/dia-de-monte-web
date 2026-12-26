import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, inject, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ListaAsistentes } from '../../models/reserva';
import { EventoService } from '../../services/evento.services';
import { Avisos } from '../../shared/avisos/avisos.service';
import { Ventana } from '../../shared/ventana/ventana';
import { FilaAsistente, csvDeAsistentes, filasDeAsistentes } from '../../utils/asistentes';
import { mensajeDeError } from '../../utils/errores';
import { TipoJornadaPipe } from '../../utils/tipo-jornada';

/** La hoja que se lleva el organizador el día de la jornada. */
@Component({
  selector: 'app-asistentes',
  imports: [DatePipe, DecimalPipe, FormsModule, RouterLink, TipoJornadaPipe, Ventana],
  templateUrl: './asistentes.html',
  styleUrl: './asistentes.css',
})
export class Asistentes implements OnInit {
  readonly id = input.required<string>();
  private eventos = inject(EventoService);
  private avisos = inject(Avisos);

  lista: ListaAsistentes | null = null;
  filas: FilaAsistente[] = [];
  error: string | null = null;
  sorteo: string | null = null;
  errorSorteo: string | null = null;
  sorteando = false;

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.error = null;
    this.eventos.asistentes(this.id()).subscribe({
      next: (lista) => this.poner(lista),
      error: (err) => (this.error = mensajeDeError(err, 'No se ha podido cargar la lista.')),
    });
  }

  get personas(): number {
    return this.filas.length;
  }

  get confirmadas(): boolean {
    return this.personas > 0;
  }

  get sorteada(): boolean {
    return this.filas.some((f) => f.puesto);
  }

  get caza(): boolean {
    return this.lista?.evento.tipo !== 'visita';
  }

  get resumen(): string {
    if (!this.personas) return 'Nadie confirmado todavía.';
    const listas = this.filas.filter((f) => f.nombre && f.documento && (!this.caza || (f.licencia && f.seguro))).length;
    const gente = this.personas === 1 ? 'Una persona' : `${this.personas} personas`;
    return listas === this.personas ? `${gente}, con todos los datos.` : `${gente}, ${listas} con todos los datos.`;
  }

  abrirSorteo(): void {
    this.errorSorteo = null;
    this.sorteo = Array.from({ length: this.personas }, (_, i) => `${i + 1}`).join('\n');
  }

  sortear(): void {
    const puestos = (this.sorteo ?? '').split('\n').map((p) => p.trim()).filter(Boolean);
    this.sorteando = true;
    this.errorSorteo = null;
    this.eventos.sortear(this.id(), puestos).subscribe({
      next: (lista) => {
        this.poner(lista);
        this.sorteando = false;
        this.sorteo = null;
        this.avisos.decir('Puestos sorteados.');
      },
      error: (err) => {
        this.sorteando = false;
        this.errorSorteo = mensajeDeError(err, 'No se ha podido hacer el sorteo.');
      },
    });
  }

  imprimir(): void {
    window.print();
  }

  descargar(): void {
    const url = URL.createObjectURL(new Blob([csvDeAsistentes(this.filas)], { type: 'text/csv;charset=utf-8' }));
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `asistentes-${this.lista!.evento.fecha_inicio.slice(0, 10)}.csv`;
    enlace.click();
    URL.revokeObjectURL(url);
  }

  private poner(lista: ListaAsistentes): void {
    this.lista = lista;
    this.filas = filasDeAsistentes(lista);
  }
}
