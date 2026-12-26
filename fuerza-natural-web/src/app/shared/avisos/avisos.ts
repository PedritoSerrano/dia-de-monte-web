import { Component, inject } from '@angular/core';
import { Ventana } from '../ventana/ventana';
import { Avisos } from './avisos.service';

@Component({
  selector: 'app-avisos',
  imports: [Ventana],
  template: `
    <div class="mensaje" role="status">
      @if (avisos.mensaje(); as texto) { <p>{{ texto }}</p> }
    </div>
    @if (avisos.pregunta(); as p) {
      <dialog appVentana aria-labelledby="titulo-pregunta" (close)="p.responder(false)">
        <div class="cuerpo">
          <h2 id="titulo-pregunta">{{ p.titulo }}</h2>
          <p class="suave">{{ p.texto }}</p>
        </div>
        <footer>
          <button class="boton claro" type="button" autofocus (click)="p.responder(false)">Volver</button>
          <button class="boton" type="button" (click)="p.responder(true)">{{ p.accion }}</button>
        </footer>
      </dialog>
    }
  `,
  styles: `
    .mensaje { position: fixed; z-index: 50; left: 50%; bottom: 28px; transform: translateX(-50%); }
    .mensaje p { padding: 13px 22px; border-radius: 24px; background: var(--tinta); color: #fff; font-weight: 500; animation: entra .2s ease-out; }
    @keyframes entra { from { opacity: 0; transform: translateY(8px); } }
    dialog { width: min(440px, calc(100vw - 24px)); }
    .cuerpo { padding-top: 26px; }
    .cuerpo p { margin-top: 10px; }
  `,
})
export class PanelAvisos {
  protected avisos = inject(Avisos);
}
