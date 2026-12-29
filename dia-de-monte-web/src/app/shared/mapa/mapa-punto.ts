import { AfterViewInit, Component, ElementRef, OnDestroy, input, output, viewChild } from '@angular/core';
import * as L from 'leaflet';
import { crearMapa, etiqueta } from './crear-mapa';

/** Mapa pequeño para marcar dónde está una finca: se pulsa y se mueve el punto. */
@Component({
  selector: 'app-mapa-punto',
  template: `<div #caja role="region" aria-label="Situación de la finca en el mapa"></div>`,
  styles: `:host { display: block; height: 260px; border-radius: 10px; overflow: hidden; } div { height: 100%; }`,
})
export class MapaPunto implements AfterViewInit, OnDestroy {
  readonly latitud = input<number | null | undefined>();
  readonly longitud = input<number | null | undefined>();
  readonly mover = output<{ latitud: number; longitud: number }>();

  private caja = viewChild.required<ElementRef<HTMLElement>>('caja');
  private mapa?: L.Map;
  private punto?: L.Marker;

  ngAfterViewInit(): void {
    this.mapa = crearMapa(this.caja().nativeElement);
    const [lat, lng] = [this.latitud(), this.longitud()];
    if (lat != null && lng != null) {
      this.situar(L.latLng(lat, lng));
      this.mapa.setView([lat, lng], 11);
    } else {
      this.mapa.setZoom(5);
    }

    this.mapa.on('click', ({ latlng }) => {
      const p = latlng.wrap();
      this.situar(p);
      this.mover.emit({ latitud: Number(p.lat.toFixed(6)), longitud: Number(p.lng.toFixed(6)) });
    });
  }

  ngOnDestroy(): void {
    this.mapa?.remove();
  }

  private situar(p: L.LatLng): void {
    if (this.punto) this.punto.setLatLng(p);
    else this.punto = L.marker(p, { icon: etiqueta('Finca', 'elegido'), interactive: false }).addTo(this.mapa!);
  }
}
