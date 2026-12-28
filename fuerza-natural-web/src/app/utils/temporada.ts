import { claveDia, diasEntre } from './fechas';
import { sinTildes } from './texto';

/** Lo que hay en una celda. Excel guarda las fechas como números. */
export type Celda = string | number;

export interface FilaTemporada {
  finca: string;
  ubicacion: string;
  /** AAAA-MM-DD, o vacía si no se entiende. */
  fecha: string;
  tipo: string;
  precio: number | null;
  plazas_max: number | null;
  especies: string[] | null;
  cupo: string;
  terreno: string | null;
  garantia: string;
  incluye: string;
  ultimo_resultado: string;
  detalles: string;
}

export interface Temporada {
  filas: FilaTemporada[];
  /** Columnas con título que no sabemos dónde poner. */
  sinUsar: string[];
}

/** Cada organizador titula sus columnas a su manera. Gana la primera regla que encaja. */
const COLUMNAS: [string, RegExp][] = [
  ['terreno', /^(terreno|tipo de (finca|terreno)|cercad[oa]|abiert[oa]|vallad[oa])/],
  ['fecha', /^(fecha|dia)\b/],
  ['precio', /^(precio|importe|pvp|coste|euros)\b(?!.*(reserva|senal|socio))/],
  ['plazas', /^((n|no|num|numero|total)( de)? )?(puestos|plazas|posturas)\b/],
  ['finca', /^(fincas?|monterias?|cotos?)\b/],
  ['mancha', /^manchas?\b/],
  ['municipio', /^(municipio|localidad|poblacion|pueblo|termino)\b/],
  ['provincia', /^(provincia|ubicacion|lugar|zona|situacion)\b/],
  ['tipo', /^(tipo|modalidad)\b/],
  ['especies', /^especies?\b/],
  ['cupo', /^(cupo|limite)/],
  ['garantia', /^garantia/],
  ['incluye', /^(que )?(incluye|comida|catering|servicios)\b/],
  ['resultado', /(resultado|abatid)/],
  ['detalles', /^(mas )?(observacion|nota|detalle|comentario|descripcion)/],
];

export const TITULOS_PLANTILLA = [
  'Fecha', 'Finca', 'Provincia', 'Tipo', 'Precio', 'Puestos', 'Especies', 'Cupo', 'Terreno', 'Garantía', 'Incluye', 'Último resultado', 'Observaciones',
];

/** Busca la fila de títulos y lee lo que hay debajo. Nulo si no están al menos la finca y la fecha. */
export function leerTemporada(tabla: Celda[][], hoy = new Date(), desde1904 = false): Temporada | null {
  for (const [i, titulos] of tabla.slice(0, 30).entries()) {
    const donde = new Map<string, number>();
    const sinUsar: string[] = [];
    titulos.forEach((titulo, columna) => {
      const limpio = simplificar(titulo);
      const campo = COLUMNAS.find(([nombre, regla]) => !donde.has(nombre) && regla.test(limpio))?.[0];
      if (campo) donde.set(campo, columna);
      else if (limpio) sinUsar.push(String(titulo).trim());
    });
    if (!donde.has('fecha') || !(donde.has('finca') || donde.has('mancha'))) continue;

    const filas = tabla.slice(i + 1)
      .map((fila) => leerFila((campo) => (donde.has(campo) ? fila[donde.get(campo)!] ?? '' : ''), hoy, desde1904))
      .filter((f) => f.finca && !/^total/i.test(f.finca) && (f.fecha || f.precio !== null || f.plazas_max !== null));
    return { filas, sinUsar };
  }
  return null;
}

function leerFila(celda: (campo: string) => Celda, hoy: Date, desde1904: boolean): FilaTemporada {
  const texto = (campo: string) => String(celda(campo)).trim();
  const detalles = [texto('detalles')];
  // Lo que no cabe en su sitio se conserva entero en los detalles.
  const corto = (campo: string, titulo: string) => {
    const valor = texto(campo);
    if (valor.length <= 200) return valor;
    detalles.push(`${titulo}: ${valor}`);
    return `${valor.slice(0, 199)}…`;
  };
  const finca = texto('finca') || texto('mancha');
  if (texto('finca') && texto('mancha')) detalles.unshift(`Mancha: ${texto('mancha')}`);
  const plazas = leerNumero(celda('plazas'));

  return {
    finca,
    ubicacion: [texto('municipio'), texto('provincia')].filter(Boolean).join(', '),
    fecha: leerFecha(celda('fecha'), hoy, desde1904),
    tipo: leerTipo(texto('tipo')),
    precio: leerNumero(celda('precio')),
    plazas_max: plazas === null ? null : Math.round(plazas),
    especies: leerEspecies(texto('especies')),
    cupo: corto('cupo', 'Cupo'),
    terreno: leerTerreno(texto('terreno')),
    garantia: corto('garantia', 'Garantía'),
    incluye: corto('incluye', 'Incluye'),
    ultimo_resultado: corto('resultado', 'Último resultado'),
    detalles: detalles.filter(Boolean).join('\n').slice(0, 2000),
  };
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** «17/01/2027», «17-1», «sábado 17 de enero», «17-ene-27» o el número de día de Excel. */
export function leerFecha(valor: Celda, hoy = new Date(), desde1904 = false): string {
  if (typeof valor === 'number') {
    if (valor < 20_000 || valor > 80_000) return '';
    return claveDia(new Date(1899, 11, 30 + Math.floor(valor) + (desde1904 ? 1462 : 0)));
  }
  const texto = simplificar(valor);
  const iso = /^(\d{4}) (\d{1,2}) (\d{1,2})/.exec(texto);
  if (iso) return montarFecha(+iso[3], +iso[2], +iso[1], hoy);

  const cifras = /\b(\d{1,2}) (\d{1,2})(?: (\d{4}|\d{2}))?\b/.exec(texto);
  if (cifras) return montarFecha(+cifras[1], +cifras[2], cifras[3] ? +cifras[3] : null, hoy);

  const letras = /\b(\d{1,2}) ?(?:de )?([a-z]{3,10})(?: (?:del? )?(\d{4}|\d{2})\b)?/.exec(texto);
  const mes = letras ? MESES.indexOf(letras[2].slice(0, 3).replace('set', 'sep')) + 1 : 0;
  return letras && mes ? montarFecha(+letras[1], mes, letras[3] ? +letras[3] : null, hoy) : '';
}

function montarFecha(dia: number, mes: number, año: number | null, hoy: Date): string {
  const crear = (a: number) => new Date(a < 100 ? 2000 + a : a, mes - 1, dia);
  let fecha = crear(año ?? hoy.getFullYear());
  if (año === null) {
    // Sin año, la más cercana mirando sobre todo adelante: la temporada va de octubre a febrero.
    const distancia = diasEntre(hoy, fecha);
    if (distancia < -120) fecha = crear(hoy.getFullYear() + 1);
    else if (distancia > 245) fecha = crear(hoy.getFullYear() - 1);
  }
  return fecha.getDate() === dia && fecha.getMonth() === mes - 1 ? claveDia(fecha) : '';
}

/** «1.250,50 €», «450 €» o «30 puestos». Nulo si no hay ninguna cifra, como en «Consultar». */
export function leerNumero(valor: Celda): number | null {
  if (typeof valor === 'number') return valor;
  const cifra = /\d[\d.,]*/.exec(valor)?.[0].replace(/[.,]+$/, '');
  if (!cifra) return null;
  // El último signo es el decimal, salvo que detrás vayan tres cifras: entonces separa los miles.
  const partes = /^(.*)[.,](\d{1,2})$/.exec(cifra);
  return Number(partes ? `${partes[1].replace(/[.,]/g, '')}.${partes[2]}` : cifra.replace(/[.,]/g, ''));
}

/** Sin tipo es montería, que es lo que lleva un calendario de monterías. Uno desconocido se deja sin elegir. */
function leerTipo(valor: string): string {
  const texto = simplificar(valor);
  if (!texto || /monter|gancho|batida/.test(texto)) return 'monteria';
  return /rece/.test(texto) ? 'rececho' : /visita/.test(texto) ? 'visita' : '';
}

function leerTerreno(valor: string): string | null {
  const texto = simplificar(valor);
  return /cerc|cerrad|vallad/.test(texto) ? 'cercado' : /abiert/.test(texto) ? 'abierto' : null;
}

function leerEspecies(valor: string): string[] | null {
  const especies = valor.split(/[,;/+\n]| y | e /i).map((e) => e.trim().slice(0, 60)).filter(Boolean)
    .map((e) => e[0].toUpperCase() + e.slice(1).toLowerCase());
  return especies.length ? [...new Set(especies)].slice(0, 30) : null;
}

/** Minúsculas, sin tildes y con un solo espacio entre palabras. */
function simplificar(valor: Celda): string {
  return sinTildes(String(valor)).replace(/[^a-z0-9]+/g, ' ').trim();
}
