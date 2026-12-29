import { DOCUMENT, Injectable, RESPONSE_INIT, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { SITIO } from './sitio';

export interface Vista {
  titulo: string;
  descripcion: string;
  /** Con la barra inicial: «/finca/3». */
  ruta: string;
  imagen?: string;
  /** Datos de schema.org para los buscadores. */
  datos?: object[];
}

const DESCRIPCION = 'Reserva monterías, recechos y visitas en fincas de toda España. Mira las plazas que quedan y habla directamente con quien organiza.';

/** Lo que enseñan WhatsApp y Google de cada página. */
@Injectable({ providedIn: 'root' })
export class Cabecera {
  private documento = inject(DOCUMENT);
  private title = inject(Title);
  private meta = inject(Meta);
  private sitio = inject(SITIO);
  private respuesta = inject(RESPONSE_INIT, { optional: true });

  poner({ titulo, descripcion, ruta, imagen, datos = [] }: Vista): void {
    const url = this.sitio + ruta;
    this.title.setTitle(`${titulo} | Día de Monte`);
    this.meta.updateTag({ name: 'description', content: descripcion });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    const og = {
      title: titulo, description: descripcion, url, image: imagen || `${this.sitio}/assets/ciervo.jpg`,
      type: 'website', site_name: 'Día de Monte', locale: 'es_ES',
    };
    for (const [nombre, content] of Object.entries(og)) this.meta.updateTag({ property: `og:${nombre}`, content });

    this.cambiar('link[rel=canonical]', () => {
      const enlace = this.documento.createElement('link');
      enlace.rel = 'canonical';
      enlace.href = url;
      return enlace;
    });
    this.cambiar('script[type="application/ld+json"]', () => {
      if (!datos.length) return null;
      const guion = this.documento.createElement('script');
      guion.type = 'application/ld+json';
      // Los textos los escriben los organizadores: sin «<» no pueden cerrar la etiqueta.
      guion.textContent = JSON.stringify(datos).replace(/</g, '\\u003c');
      return guion;
    });
  }

  /** Para que un buscador no guarde como buena una página que no existe o que no ha podido cargar. */
  fallo(estado: number): void {
    if (this.respuesta) this.respuesta.status = estado === 404 ? 404 : 503;
  }

  private cambiar(selector: string, crear: () => HTMLElement | null): void {
    this.documento.head.querySelector(selector)?.remove();
    const nuevo = crear();
    if (nuevo) this.documento.head.appendChild(nuevo);
  }
}

/** Al cambiar de página se parte de cero: ninguna hereda la foto ni la dirección de la anterior. */
@Injectable()
export class CabeceraPorRuta extends TitleStrategy {
  private cabecera = inject(Cabecera);

  override updateTitle(estado: RouterStateSnapshot): void {
    const titulo = (this.buildTitle(estado) ?? 'Día de Monte').replace(' | Día de Monte', '');
    let ruta = estado.root;
    while (ruta.firstChild) ruta = ruta.firstChild;
    this.cabecera.poner({ titulo, descripcion: ruta.data['descripcion'] ?? DESCRIPCION, ruta: estado.url.split(/[?#]/)[0] });
  }
}
