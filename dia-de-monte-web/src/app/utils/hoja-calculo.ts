import { Celda } from './temporada';

export interface Libro {
  hojas: Celda[][][];
  /** Los Excel antiguos de Mac cuentan los días desde 1904. */
  desde1904: boolean;
}

const MAXIMO = 5 * 1024 * 1024;

/** Lee un .xlsx o un .csv sin que salga del navegador. Los errores que lanza se pueden enseñar tal cual. */
export async function leerArchivo(archivo: File): Promise<Libro> {
  if (archivo.size > MAXIMO) throw new Error('El archivo pasa de 5 MB. Quítale las fotos o copia y pega las celdas.');
  const datos = new Uint8Array(await archivo.arrayBuffer());

  // Un .xlsx es un ZIP y empieza por «PK»; un .xls de los antiguos, por D0 CF.
  if (datos[0] === 0x50 && datos[1] === 0x4b) return leerXlsx(datos);
  if (datos[0] === 0xd0 && datos[1] === 0xcf) throw new Error('Es un Excel antiguo o con contraseña. Ábrelo y guárdalo como .xlsx, sin contraseña.');
  if (datos.includes(0)) throw new Error('No reconocemos ese archivo. Sube un Excel (.xlsx) o un CSV.');
  return { hojas: [leerTexto(decodificar(datos))], desde1904: false };
}

/** Celdas copiadas de Excel (separadas por tabuladores) o un CSV con comas o puntos y coma. */
export function leerTexto(texto: string): string[][] {
  const limpio = texto.replace(/^\uFEFF/, '');
  const primera = limpio.split('\n', 1)[0];
  const separador = ['\t', ';', ','].find((s) => primera.includes(s)) ?? ';';
  const filas: string[][] = [[]];
  let celda = '';
  let entreComillas = false;

  for (let i = 0; i < limpio.length; i++) {
    const c = limpio[i];
    if (entreComillas) {
      if (c !== '"') celda += c;
      else if (limpio[i + 1] === '"') celda += limpio[++i];
      else entreComillas = false;
    } else if (c === '"' && !celda) {
      entreComillas = true;
    } else if (c === separador || c === '\n') {
      filas.at(-1)!.push(celda.trim());
      celda = '';
      if (c === '\n') filas.push([]);
    } else {
      celda += c;
    }
  }
  filas.at(-1)!.push(celda.trim());
  return filas;
}

/** Excel en español guarda los CSV en Windows-1252; los demás programas, en UTF-8. */
function decodificar(datos: Uint8Array): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(datos);
  } catch {
    return new TextDecoder('windows-1252').decode(datos);
  }
}

async function leerXlsx(datos: Uint8Array): Promise<Libro> {
  const { unzipSync, strFromU8 } = await import('fflate');
  const esHoja = /^xl\/worksheets\/sheet(\d+)\.xml$/;
  let archivos: Record<string, Uint8Array>;
  try {
    archivos = unzipSync(datos, {
      filter: ({ name, originalSize }) => {
        const sirve = esHoja.test(name) || name === 'xl/sharedStrings.xml' || name === 'xl/workbook.xml';
        if (sirve && originalSize > 20 * MAXIMO) throw new Error('demasiado grande');
        return sirve;
      },
    });
  } catch {
    throw new Error('No se ha podido abrir el Excel. Prueba a guardarlo otra vez como .xlsx.');
  }

  const xml = (nombre: string) => (archivos[nombre] ? new DOMParser().parseFromString(strFromU8(archivos[nombre]), 'text/xml') : null);
  const compartidos = etiquetas(xml('xl/sharedStrings.xml'), 'si').map(textoDe);
  const hojas = Object.keys(archivos).filter((n) => esHoja.test(n))
    .sort((a, b) => Number(esHoja.exec(a)![1]) - Number(esHoja.exec(b)![1]))
    .map((nombre) => etiquetas(xml(nombre), 'row').map((fila) => leerFila(fila, compartidos)));

  if (!hojas.length) throw new Error('No reconocemos ese archivo. Sube un Excel (.xlsx) o un CSV.');
  const marca = etiquetas(xml('xl/workbook.xml'), 'workbookPr')[0]?.getAttribute('date1904');
  return { hojas, desde1904: marca === '1' || marca === 'true' };
}

function leerFila(fila: Element, compartidos: string[]): Celda[] {
  const celdas: Celda[] = [];
  let siguiente = 0;
  for (const c of etiquetas(fila, 'c')) {
    // Las celdas vacías no aparecen: la columna está en la referencia, «C7».
    const letras = /^[A-Z]+/.exec(c.getAttribute('r') ?? '')?.[0];
    const columna = letras ? [...letras].reduce((n, l) => n * 26 + l.charCodeAt(0) - 64, 0) - 1 : siguiente;
    siguiente = columna + 1;
    if (columna > 200) break;

    const valor = etiquetas(c, 'v')[0]?.textContent ?? '';
    const tipo = c.getAttribute('t') ?? 'n';
    celdas[columna] = tipo === 's' ? compartidos[Number(valor)] ?? ''
      : tipo === 'inlineStr' ? textoDe(etiquetas(c, 'is')[0] ?? c)
      : tipo === 'n' && valor ? Number(valor)
      : tipo === 'e' ? '' : valor;
  }
  return Array.from(celdas, (c) => c ?? '');
}

/** Un texto con varios formatos viene en trozos. Los fonéticos del japonés no cuentan. */
function textoDe(nodo: Element): string {
  return etiquetas(nodo, 't').filter((t) => t.parentElement?.localName !== 'rPh').map((t) => t.textContent ?? '').join('');
}

function etiquetas(nodo: Document | Element | null, nombre: string): Element[] {
  return nodo ? Array.from(nodo.getElementsByTagNameNS('*', nombre)) : [];
}
