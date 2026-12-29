import { Injectable, inject } from '@angular/core';
import { Avisos } from '../avisos/avisos.service';
import { SITIO } from './sitio';

/** En el móvil abre el menú de compartir, con WhatsApp; en el ordenador copia el enlace. */
@Injectable({ providedIn: 'root' })
export class Compartir {
  private avisos = inject(Avisos);
  private sitio = inject(SITIO);

  async enlace(ruta: string, title: string): Promise<void> {
    const url = this.sitio + ruta;
    if ('share' in navigator && matchMedia('(pointer: coarse)').matches) {
      // Falla también cuando se cierra el menú sin elegir nada.
      await navigator.share({ title, url }).catch(() => undefined);
      return;
    }
    await this.copiar(url, 'Enlace copiado. Pégalo en WhatsApp o en tu web.');
  }

  async copiar(texto: string, aviso: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(texto);
      this.avisos.decir(aviso);
    } catch {
      this.avisos.decir(texto);
    }
  }
}
