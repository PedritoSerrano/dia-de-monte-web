import { Pipe, PipeTransform } from '@angular/core';

const TIPOS: Record<string, string> = { monteria: 'Montería', rececho: 'Rececho', visita: 'Visita' };

/** La API guarda los tipos sin tilde: aquí se escriben bien. */
@Pipe({ name: 'tipoJornada' })
export class TipoJornadaPipe implements PipeTransform {
  transform(tipo?: string): string {
    return tipo ? TIPOS[tipo] ?? tipo : '';
  }
}
