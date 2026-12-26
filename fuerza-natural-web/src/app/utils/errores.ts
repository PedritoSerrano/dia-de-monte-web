/** El mensaje que da la API, o el primero de sus errores de validación. */
export function mensajeDeError(err: any, siNoHay: string): string {
  if (err?.status === 0) return 'No se ha podido conectar con el servidor. Espera un momento y vuelve a intentarlo.';
  if (err?.status === 429) return 'Demasiados intentos seguidos. Espera un minuto.';
  if (err?.status >= 500) return siNoHay;

  const errores = Object.values(err?.error?.errors ?? {}) as string[][];
  return errores[0]?.[0] ?? err?.error?.message ?? siNoHay;
}
