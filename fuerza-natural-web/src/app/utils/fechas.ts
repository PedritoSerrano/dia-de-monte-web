/** Día local en formato AAAA-MM-DD. */
export function claveDia(fecha: Date): string {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
}

/** Medianoche local del día que dice la API, sin que la zona horaria lo cambie. */
export function leerDia(fecha: string): Date {
  const [a, m, d] = fecha.slice(0, 10).split('-').map(Number);
  return new Date(a, m - 1, d);
}

export function sumarDias(fecha: Date, dias: number): Date {
  return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() + dias);
}

/** Días de calendario entre dos fechas. Se redondea porque los cambios de hora dan días de 23 o 25 horas. */
export function diasEntre(desde: Date, hasta: Date): number {
  return Math.round((sumarDias(hasta, 0).getTime() - sumarDias(desde, 0).getTime()) / 86_400_000);
}

/** "hoy", "mañana", "en 9 días" */
export function dentroDe(dias: number): string {
  return dias <= 0 ? 'hoy' : dias === 1 ? 'mañana' : `en ${dias} días`;
}
