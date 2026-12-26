import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth.services';
import { PanelAvisos } from '../../shared/avisos/avisos';

/** Cabecera y pie de lo que ve un cliente. El panel tiene su propia barra. */
@Component({
  selector: 'app-publico',
  imports: [PanelAvisos, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <header>
      <a class="nombre" routerLink="/"><span class="marca" aria-hidden="true"></span><b>Fuerza Natural</b></a>
      <nav aria-label="Principal">
        @if (auth.isAuthenticated()) {
          <a routerLink="/mis-reservas" routerLinkActive="actual" ariaCurrentWhenActive="page">Mis reservas</a>
          <a routerLink="/cuenta" routerLinkActive="actual" ariaCurrentWhenActive="page">Cuenta</a>
          @if (auth.esOrganizador()) { <a class="boton claro mini" routerLink="/dashboard">Panel</a> }
        } @else {
          <a class="ancho" routerLink="/registro" [queryParams]="{ organizador: 1 }">Publica tu finca</a>
          <a class="boton claro mini" routerLink="/entrar">Entrar</a>
        }
      </nav>
    </header>
    <main><router-outlet /></main>
    <footer>
      <a routerLink="/condiciones">Condiciones</a>
      <a routerLink="/privacidad">Privacidad</a>
      <a routerLink="/creditos">Autores de las fotos y los mapas</a>
    </footer>
    <app-avisos />
  `,
  styles: `
    :host { display: flex; flex-direction: column; min-height: 100%; }
    header { position: sticky; top: 0; z-index: 20; display: flex; align-items: center; justify-content: space-between; gap: 20px; height: var(--cabecera); padding: 0 var(--margen); background: #fff; border-bottom: 1px solid var(--linea); }
    .nombre { display: flex; align-items: center; gap: 12px; font-size: 18px; letter-spacing: -.01em; text-decoration: none; }
    .nombre b { font-weight: 600; }
    nav { display: flex; align-items: center; gap: clamp(14px, 2.4vw, 30px); font-weight: 500; white-space: nowrap; }
    nav a:not(.boton) { padding: 10px 0; text-decoration: none; color: var(--tinta-2); }
    nav a:not(.boton):hover, nav a.actual:not(.boton) { color: var(--tinta); }
    nav a.actual:not(.boton) { box-shadow: inset 0 -2px var(--tinta); }
    main { flex: 1; }
    footer { display: flex; flex-wrap: wrap; gap: 6px 26px; padding: 18px var(--margen); border-top: 1px solid var(--linea); font-size: 14px; color: var(--tinta-2); }
    @media (max-width: 560px) { header { height: 60px; } .nombre { gap: 8px; } .nombre b { font-size: 16px; } nav { font-size: 15px; } }
    @media (max-width: 430px) { .ancho { display: none; } .nombre b { display: none; } .nombre { min-width: 60px; } }
  `,
})
export class Publico {
  protected auth = inject(AuthService);
}
