import * as L from 'leaflet';

const ign = (servicio: string, capa: string) =>
  `https://www.ign.es/wmts/${servicio}?service=WMTS&request=GetTile&version=1.0.0&layer=${capa}` +
  '&style=default&format=image/jpeg&tilematrixset=GoogleMapsCompatible&tilematrix={z}&tilerow={y}&tilecol={x}';

/** Mapa del Instituto Geográfico Nacional: general de lejos y topográfico, con curvas de nivel, de cerca. */
export function crearMapa(caja: HTMLElement): L.Map {
  const mapa = L.map(caja, { center: [39.4, -4.2], zoom: 7, minZoom: 5, maxZoom: 17, zoomControl: false });
  const attribution = '© <a href="https://www.ign.es/">Instituto Geográfico Nacional</a>';

  mapa.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
  L.control.zoom({ position: 'topleft', zoomInTitle: 'Acercar', zoomOutTitle: 'Alejar' }).addTo(mapa);
  L.tileLayer(ign('ign-base', 'IGNBaseTodo'), { attribution, maxZoom: 13 }).addTo(mapa);
  L.tileLayer(ign('mapa-raster', 'MTN'), { attribution, minZoom: 14, maxZoom: 17 }).addTo(mapa);

  // Leaflet mide la caja una sola vez: si cambia de tamaño hay que avisarle.
  const observador = new ResizeObserver(() => mapa.invalidateSize());
  observador.observe(caja);
  mapa.on('unload', () => observador.disconnect());

  return mapa;
}

/** Etiqueta con el nombre. El texto entra como texto, nunca como HTML: lo escriben los propietarios. */
export function etiqueta(texto: string, clase = ''): L.DivIcon {
  const html = document.createElement('span');
  html.textContent = texto;
  return L.divIcon({ html, className: `punto ${clase}`, iconSize: [0, 0] });
}
