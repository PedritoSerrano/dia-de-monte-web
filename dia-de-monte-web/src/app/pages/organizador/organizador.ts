import { DecimalPipe } from '@angular/common';
import { Component, OnInit, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Organizador } from '../../models/catalogo';
import { CatalogoService } from '../../services/catalogo.service';
import { Cabecera } from '../../shared/cabecera/cabecera';
import { Foto } from '../../shared/foto/foto';
import { ListaJornadas } from '../../shared/jornada/lista-jornadas';
import { vistaOrganizador } from '../../utils/vista';
import { enlaceWhatsapp } from '../../utils/whatsapp';

/** La página que cada organizador envía a sus clientes: solo sus fincas y sus jornadas. */
@Component({
  selector: 'app-organizador',
  imports: [DecimalPipe, Foto, ListaJornadas, RouterLink],
  template: `
    <div class="pagina">
      @if (error) {
        <div class="vacio"><h1>No hemos encontrado a este organizador</h1><p><a routerLink="/">Ver todas las jornadas</a></p></div>
      } @else if (sinCargar) {
        <div class="vacio"><h1>No se ha podido cargar la página</h1><p>Vuelve a intentarlo en unos minutos.</p></div>
      } @else if (organizador) {
        <div class="titular">
          <h1>{{ organizador.nombre }}</h1>
          @if (whatsapp) { <a class="boton claro" target="_blank" rel="noopener" [href]="whatsapp"><i class="ph ph-whatsapp-logo" aria-hidden="true"></i>Escribir por WhatsApp</a> }
        </div>
        <section>
          <h2>{{ organizador.jornadas.length ? 'Próximas jornadas' : 'Ahora mismo no tiene jornadas abiertas' }}</h2>
          <app-lista-jornadas [jornadas]="organizador.jornadas" />
        </section>
        <section>
          <h2>{{ organizador.fincas.length === 1 ? 'Su finca' : 'Sus fincas' }}</h2>
          <div class="fincas">
            @for (f of organizador.fincas; track f.id) {
              <a [routerLink]="['/finca', f.id]">
                <app-foto [imagenes]="f.imagenes" />
                <h3>{{ f.nombre }}</h3>
                <p class="suave">{{ f.ubicacion }}</p>
                <p><strong>{{ f.precio_base | number: '1.0-2' }} €</strong> por persona</p>
              </a>
            }
          </div>
        </section>
      } @else {
        <div class="hueco"></div>
      }
    </div>
  `,
  styles: `
    .pagina { max-width: 1120px; }
    .titular { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px 24px; }
    h1 { font-size: clamp(32px, 4vw, 48px); }
    section { margin-top: 36px; }
    h2 { margin-bottom: 16px; }
    .hueco { height: 400px; }
    .fincas { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr)); gap: 32px 28px; }
    .fincas a { text-decoration: none; }
    .fincas a:hover h3 { text-decoration: underline; text-underline-offset: 3px; }
    .fincas app-foto { aspect-ratio: 4 / 3; margin-bottom: 12px; border-radius: 12px; }
  `,
})
export class PaginaOrganizador implements OnInit {
  readonly id = input.required<string>();
  private catalogo = inject(CatalogoService);
  private cabecera = inject(Cabecera);
  protected organizador: Organizador | null = null;
  protected whatsapp: string | null = null;
  protected error = false;
  protected sinCargar = false;

  ngOnInit(): void {
    this.catalogo.organizador(this.id()).subscribe({
      next: (o) => {
        this.organizador = o;
        this.whatsapp = o.whatsapp && enlaceWhatsapp(o.whatsapp, 'Hola, he visto tus jornadas en Día de Monte y quería preguntarte una cosa.');
        this.cabecera.poner(vistaOrganizador(o));
      },
      error: (err) => {
        this.error = err.status === 404;
        this.sinCargar = !this.error;
        this.cabecera.fallo(err.status);
      },
    });
  }
}
