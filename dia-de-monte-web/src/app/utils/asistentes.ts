import { ListaAsistentes } from '../models/reserva';

export interface FilaAsistente {
  reserva: number;
  cliente: string;
  telefono: string;
  puesto: string;
  nombre: string;
  documento: string;
  licencia: string;
  seguro: string;
  /** Lo que falta por cobrar de la reserva; solo en su primera fila, para que la suma cuadre. */
  debe: number | null;
}

/** Una fila por persona, también por las que aún no han dado su nombre. */
export function filasDeAsistentes(lista: ListaAsistentes): FilaAsistente[] {
  return lista.reservas.flatMap((r) =>
    Array.from({ length: r.personas }, (_, i) => {
      const a = r.asistentes[i];
      return {
        reserva: r.id,
        cliente: r.cliente,
        telefono: r.telefono ?? '',
        puesto: r.puestos[i] ?? '',
        nombre: a?.nombre ?? '',
        documento: a?.documento ?? '',
        licencia: a?.licencia ?? '',
        seguro: a?.seguro ?? '',
        debe: i === 0 ? Math.max(0, Number(r.precio_total) - Number(r.pagado)) : null,
      };
    }));
}

/** CSV para Excel en español: separado por punto y coma y con la marca que conserva las tildes. */
export function csvDeAsistentes(filas: FilaAsistente[]): string {
  // Un texto que empieza por = + - @ se ejecutaría como fórmula al abrir la hoja: lo escriben los clientes.
  const celda = (valor: string | number | null) => {
    if (typeof valor === 'number') return String(valor).replace('.', ',');
    const texto = valor ?? '';
    return `"${(/^[=+\-@\t\r]/.test(texto) ? `'${texto}` : texto).replaceAll('"', '""')}"`;
  };
  const titulos = ['Puesto', 'Nombre', 'DNI', 'Licencia', 'Seguro', 'Reserva de', 'Teléfono', 'Falta por pagar'];
  const lineas = filas.map((f) => [f.puesto, f.nombre, f.documento, f.licencia, f.seguro, f.cliente, f.telefono, f.debe]);

  return '\uFEFF' + [titulos, ...lineas].map((linea) => linea.map(celda).join(';')).join('\r\n');
}
