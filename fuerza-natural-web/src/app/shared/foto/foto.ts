import { Component, computed, input, signal } from '@angular/core';
import { urlImagen } from '../../utils/imagen';

/** Primera foto de una finca. Si no tiene, o no carga, lo dice en vez de dejar un hueco roto. */
@Component({
  selector: 'app-foto',
  template: `
    @if (src() && fallida() !== src()) {
      <img [src]="src()" [alt]="alt()" loading="lazy" decoding="async" (error)="fallida.set(src())">
    } @else {
      <span><i class="ph ph-image" aria-hidden="true"></i>{{ breve() ? '' : 'Sin fotos' }}</span>
    }
  `,
  styles: `
    :host { display: block; overflow: hidden; background: #eceeee; }
    img { display: block; width: 100%; height: 100%; object-fit: cover; }
    span { display: grid; place-content: center; justify-items: center; gap: 4px; height: 100%; font-size: 14px; color: var(--tinta-2); }
    i { font-size: 26px; }
  `,
})
export class Foto {
  readonly imagenes = input<string[] | null | undefined>();
  readonly alt = input('');
  readonly breve = input(false);

  protected src = computed(() => urlImagen(this.imagenes()?.[0]));
  protected fallida = signal('');
}
