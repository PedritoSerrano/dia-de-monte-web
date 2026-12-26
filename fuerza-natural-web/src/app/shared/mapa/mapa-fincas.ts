import { AfterViewInit, Component, ElementRef, OnDestroy, effect, input, output, viewChild } from '@angular/core';
import * as L from 'leaflet';
import { Finca } from '../../models/finca';
import { crearMapa, etiqueta } from './crear-mapa';

/** Todas las fincas que tienen punto en el mapa. Al pulsar una, avisa a la página. */
@Component({
  selector: 'app-mapa-fincas',
  template: `<div #caja role="region" aria-label="Mapa de fincas"></div>`,
  styles: `:host, div { display: block; height: 100%; }`,
})
export class MapaFincas implements AfterViewInit, OnDestroy {
  readonly fincas = input<Finca[]>([]);
  readonly elegida = input<number | undefined>();
  readonly elegir = output<Finca>();

  private caja = viewChild.required<ElementRef<HTMLElement>>('caja');
  private mapa?: L.Map;
  private puntos = L.layerGroup();
  private encuadre = '';

  constructor() {
    effect(() => this.pintar(this.fincas(), this.elegida()));
  }

  ngAfterViewInit(): void {
    this.mapa = crearMapa(this.caja().nativeElement);
    this.puntos.addTo(this.mapa);
    this.pintar(this.fincas(), this.elegida());
  }

  ngOnDestroy(): void {
    this.mapa?.remove();
  }

  private pintar(fincas: Finca[], elegida?: number): void {
    if (!this.mapa) return;

    this.puntos.clearLayers();
    const situadas = fincas.filter((f) => f.latitud != null && f.longitud != null);
    for (const finca of situadas) {
      const activa = finca.id === elegida;
      L.marker([finca.latitud!, finca.longitud!], {
        icon: etiqueta(finca.nombre, activa ? 'elegido' : finca.estado === 'activa' ? '' : 'apagado'),
        zIndexOffset: activa ? 1000 : 0,
      }).on('click', () => this.elegir.emit(finca)).addTo(this.puntos);
    }

    // Se encuadra al filtrar, no al elegir una finca: así el mapa no salta bajo el cursor.
    const encuadre = situadas.map((f) => f.id).join();
    if (situadas.length && encuadre !== this.encuadre) {
      this.encuadre = encuadre;
      this.mapa.fitBounds(L.latLngBounds(situadas.map((f) => [f.latitud!, f.longitud!])), { padding: [70, 70], maxZoom: 11, animate: false });
    }
  }
}
