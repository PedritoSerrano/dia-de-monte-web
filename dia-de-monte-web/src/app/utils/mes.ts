import { claveDia, leerDia } from './fechas';

/** Los días de un mes en semanas que empiezan en lunes, con huecos antes del día 1. `mes` es AAAA-MM. */
export function diasDelMes(mes: string): (string | null)[] {
  const primero = leerDia(`${mes}-01`);
  const huecos = (primero.getDay() + 6) % 7;
  const cuantos = new Date(primero.getFullYear(), primero.getMonth() + 1, 0).getDate();
  return [
    ...Array<null>(huecos).fill(null),
    ...Array.from({ length: cuantos }, (_, i) => `${mes}-${String(i + 1).padStart(2, '0')}`),
  ];
}

export function sumarMeses(mes: string, n: number): string {
  const d = leerDia(`${mes}-01`);
  return claveDia(new Date(d.getFullYear(), d.getMonth() + n, 1)).slice(0, 7);
}
