import { Component, input } from '@angular/core';
import { Ficha } from '../../models/evento';

/** Cupo, especies, garantía... Solo salen los datos que ha dado el organizador. */
@Component({
  selector: 'app-ficha-jornada',
  template: `
    <dl class="ficha">
      @if (ficha().cupo) { <div><dt>Cupo</dt><dd>{{ ficha().cupo }}</dd></div> }
      @if (ficha().especies?.length) { <div><dt>Especies</dt><dd>{{ ficha().especies!.join(', ') }}</dd></div> }
      @if (ficha().terreno) { <div><dt>Terreno</dt><dd>{{ ficha().terreno === 'cercado' ? 'Finca cercada' : 'Finca abierta' }}</dd></div> }
      @if (ficha().garantia) { <div><dt>Garantía</dt><dd>{{ ficha().garantia }}</dd></div> }
      @if (ficha().incluye) { <div><dt>Incluye</dt><dd>{{ ficha().incluye }}</dd></div> }
      @if (ficha().ultimo_resultado) { <div><dt>Último resultado</dt><dd>{{ ficha().ultimo_resultado }}</dd></div> }
    </dl>
  `,
})
export class FichaJornada {
  readonly ficha = input.required<Partial<Ficha>>();
}
