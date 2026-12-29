import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-no-encontrada',
  imports: [RouterLink],
  template: `
    <div class="pagina">
      <h1>Aquí no hay nada</h1>
      <p>La dirección está mal escrita o la página ya no existe. Si te la ha enviado un organizador, pídele el enlace otra vez.</p>
      <a class="boton" routerLink="/">Ver jornadas con plaza</a>
    </div>
  `,
  styles: `
    .pagina { max-width: 640px; padding-top: clamp(56px, 12vh, 130px); }
    h1 { font-size: clamp(32px, 4vw, 48px); }
    p { margin: 14px 0 28px; font-size: 18px; color: var(--tinta-2); }
  `,
})
export class NoEncontrada {}
