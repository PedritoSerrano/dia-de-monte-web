import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Las licencias Creative Commons de las fotos obligan a citar a sus autores. */
@Component({
  selector: 'app-creditos',
  imports: [RouterLink],
  template: `
    <main class="pagina">
      <a routerLink="/">Volver</a>
      <h1>Autores de las fotos y los mapas</h1>
      <p class="suave">Las fotos son de Wikimedia Commons y se han reducido de tamaño. Las fincas son inventadas: las fotos son de otros lugares.</p>
      <div class="tabla">
        <table>
          <thead><tr><th>Foto</th><th>Autor</th><th>Licencia</th></tr></thead>
          <tbody>
            @for (f of fotos; track f[0]) {
              <tr><td>{{ f[0] }}</td><td>{{ f[1] }}</td><td><a [href]="'https://creativecommons.org/licenses/' + f[3]">{{ f[2] }}</a></td></tr>
            }
          </tbody>
        </table>
      </div>
      <p>Mapas: Instituto Geográfico Nacional de España, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, ign.es.</p>
    </main>
  `,
  styles: `
    .pagina { max-width: 860px; }
    h1 { margin: 26px 0 10px; }
    .tabla { margin: 28px 0; }
  `,
})
export class Creditos {
  protected readonly fotos = [
    ['Parque nacional de Cabañeros, números 08, 17, 40, 41, 54, 57, 60 y 76', 'FrDr', 'CC BY-SA 4.0', 'by-sa/4.0/'],
    ['Ciervo común (Cervus elaphus), Parque de Doñana', 'Diego Delso, delso.photo', 'CC BY-SA 4.0', 'by-sa/4.0/'],
    ['Dehesa con encinas y estanque', 'jasuparri', 'CC BY-SA 4.0', 'by-sa/4.0/'],
    ['Dehesa de encinas en invierno', 'Parnacor15', 'CC BY-SA 3.0 ES', 'by-sa/3.0/es/'],
    ['Dehesa de Cerro Alto', 'Lito Encinas', 'CC BY-SA 3.0', 'by-sa/3.0/'],
    ['Rode patrijs (Alectoris rufa)', 'Bouke ten Cate', 'CC BY 4.0', 'by/4.0/'],
  ];
}
