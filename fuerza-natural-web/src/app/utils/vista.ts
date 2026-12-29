import { FincaPublica, Jornada, Organizador } from '../models/catalogo';
import { Vista } from '../shared/cabecera/cabecera';
import { leerDia } from './fechas';
import { urlImagen } from './imagen';
import { TipoJornadaPipe } from './tipo-jornada';

const nombreTipo = new TipoJornadaPipe();
const dia = (fecha: string) =>
  leerDia(fecha).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
const euros = (precio: string | number | undefined) => `${Number(precio ?? 0).toLocaleString('es-ES')} €`;
const frases = (...partes: (string | null | undefined | false)[]) =>
  partes.map((p) => p && p.trim().replace(/\.$/, '')).filter(Boolean).join('. ') + '.';

/** No dice cuántas plazas quedan: el mensaje de WhatsApp se queda como estaba al enviarlo. */
export function vistaJornada(f: FincaPublica, j: Jornada, sitio: string): Vista {
  return {
    titulo: `${nombreTipo.transform(j.tipo)} en ${f.nombre}, ${dia(j.fecha)}`,
    descripcion: frases(`${euros(j.precio)} por persona`, j.cupo && `Cupo: ${j.cupo}`, f.ubicacion, `Organiza ${f.organizador.nombre}`),
    ruta: rutaJornada(f.id, j.id),
    imagen: urlImagen(f.imagenes?.[0]),
    datos: [datosJornada(f, j, sitio)],
  };
}

export function vistaFinca(f: FincaPublica, jornadas: Jornada[], sitio: string): Vista {
  return {
    titulo: f.nombre,
    descripcion: frases(
      f.ubicacion,
      jornadas.length ? `Próxima jornada: ${dia(jornadas[0].fecha)}, ${euros(jornadas[0].precio)}` : `Desde ${euros(f.precio_base)} por persona`,
      f.especies?.length ? f.especies.join(', ') : '',
      `Organiza ${f.organizador.nombre}`,
    ),
    ruta: `/finca/${f.id}`,
    imagen: urlImagen(f.imagenes?.[0]),
    datos: jornadas.map((j) => datosJornada(f, j, sitio)),
  };
}

export function vistaOrganizador(o: Organizador): Vista {
  const n = o.jornadas.length;
  return {
    titulo: o.nombre,
    descripcion: frases(
      n === 1 ? 'Una jornada abierta' : n ? `${n} jornadas abiertas` : 'Fincas y jornadas de caza',
      n > 0 && `La próxima, el ${dia(o.jornadas[0].fecha)} en ${o.jornadas[0].finca?.nombre}`,
      'Reserva directamente con el organizador',
    ),
    ruta: `/organizador/${o.id}`,
    imagen: urlImagen(o.fincas.find((f) => f.imagenes?.length)?.imagenes?.[0]),
  };
}

export const rutaJornada = (finca: number, jornada: number) => `/finca/${finca}?jornada=${jornada}`;

/** https://schema.org/Event, lo que Google usa para enseñar la fecha y el precio. */
function datosJornada(f: FincaPublica, j: Jornada, sitio: string): object {
  const url = sitio + rutaJornada(f.id, j.id);
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: `${nombreTipo.transform(j.tipo)} en ${f.nombre}`,
    startDate: j.fecha,
    endDate: j.fecha,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    description: j.detalles ?? undefined,
    image: f.imagenes?.length ? f.imagenes.map(urlImagen) : undefined,
    url,
    location: { '@type': 'Place', name: f.nombre, address: { '@type': 'PostalAddress', addressRegion: f.ubicacion, addressCountry: 'ES' } },
    organizer: { '@type': 'Organization', name: f.organizador.nombre, url: `${sitio}/organizador/${f.organizador.id}` },
    offers: {
      '@type': 'Offer', url, price: j.precio, priceCurrency: 'EUR',
      availability: `https://schema.org/${j.plazas_libres ? 'InStock' : 'SoldOut'}`,
    },
  };
}
