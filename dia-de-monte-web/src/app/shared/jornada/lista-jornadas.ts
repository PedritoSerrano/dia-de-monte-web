import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Jornada } from '../../models/catalogo';
import { leerDia } from '../../utils/fechas';
import { TipoJornadaPipe } from '../../utils/tipo-jornada';
import { Foto } from '../foto/foto';

/** Jornadas abiertas, una por fila. Cada una lleva a la ficha de su finca con el día ya elegido. */
@Component({
  selector: 'app-lista-jornadas',
  imports: [DatePipe, DecimalPipe, Foto, RouterLink, TipoJornadaPipe],
  template: `
    <ul>
      @for (j of jornadas(); track j.id) {
        <li>
          <a [routerLink]="['/finca', j.finca?.id]" [queryParams]="{ jornada: j.id }" [class.completa]="!j.plazas_libres">
            <app-foto [imagenes]="j.finca?.imagenes" [breve]="true" />
            <time [attr.datetime]="j.fecha"><b>{{ dia(j) | date: 'd' }}</b>{{ dia(j) | date: 'MMM' }}<small>{{ dia(j) | date: 'EEE' }}</small></time>
            <div>
              <h3>{{ j.tipo | tipoJornada }} en {{ j.finca?.nombre }}</h3>
              <p class="suave">{{ j.finca?.ubicacion }}</p>
              @if (j.cupo) { <p class="cupo">{{ j.cupo }}</p> }
              <p class="plazas" [class.pocas]="j.plazas_libres > 0 && j.plazas_libres <= 3">{{ plazas(j.plazas_libres) }}</p>
            </div>
            <strong>{{ j.precio | number: '1.0-2' }} €</strong>
          </a>
        </li>
      }
    </ul>
  `,
  styles: `
    ul { margin: 0; padding: 0; list-style: none; }
    a { display: grid; grid-template-columns: 168px 52px minmax(0, 1fr) auto; align-items: center; gap: 22px; padding: 18px 0; border-top: 1px solid var(--linea); text-decoration: none; }
    li:last-child a { border-bottom: 1px solid var(--linea); }
    a:hover h3 { text-decoration: underline; text-underline-offset: 3px; }
    app-foto { height: 112px; border-radius: 8px; }
    time { display: grid; justify-items: center; line-height: 1.25; }
    time b { font-size: 28px; font-weight: 600; letter-spacing: -.03em; line-height: 1.1; }
    time small { font-size: 14px; color: var(--tinta-2); }
    .cupo { margin-top: 4px; }
    .plazas { margin-top: 4px; font-size: 15px; }
    .pocas { color: var(--naranja-2); font-weight: 600; }
    strong { font-size: 19px; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .completa { color: var(--tinta-2); }
    .completa app-foto { filter: grayscale(1) opacity(.6); }
    @media (max-width: 560px) {
      a { grid-template-columns: 44px minmax(0, 1fr) auto; gap: 14px; padding: 14px 0; }
      app-foto { grid-column: 1 / -1; height: 150px; }
    }
  `,
})
export class ListaJornadas {
  readonly jornadas = input.required<Jornada[]>();

  protected dia = (j: Jornada) => leerDia(j.fecha);

  protected plazas(libres: number): string {
    return libres === 0 ? 'Completa' : libres === 1 ? 'Queda una plaza' : `Quedan ${libres} plazas`;
  }
}
