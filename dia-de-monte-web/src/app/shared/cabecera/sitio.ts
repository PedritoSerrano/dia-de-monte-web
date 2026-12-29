import { DOCUMENT, InjectionToken, inject } from '@angular/core';

/** Dirección de la web, sin la barra final. En el servidor viene de la configuración. */
export const SITIO = new InjectionToken<string>('SITIO', {
  providedIn: 'root',
  factory: () => new URL('.', inject(DOCUMENT).baseURI).href.replace(/\/+$/, ''),
});
