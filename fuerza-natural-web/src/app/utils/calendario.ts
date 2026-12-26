import { Evento } from '../models/evento';
import { Finca } from '../models/finca';
import { plazasOcupadas } from './estadisticas';
import { diasEntre, leerDia, sumarDias } from './fechas';

/** Una jornada dura un día, pero su bloque ocupa tres columnas para que quepa el texto. */
const ANCHO_MINIMO = 3;

export interface Bloque {
  evento: Evento;
  columna: number;
  ancho: number;
  carril: number;
  ocupadas: number;
  lleno: number;
}

export interface Fila {
  finca: Finca;
  bloques: Bloque[];
  carriles: number;
}

/** Lunes de la semana de una fecha. */
export function lunes(fecha: Date): Date {
  return sumarDias(fecha, -((fecha.getDay() + 6) % 7));
}

/** Reparte las jornadas de cada finca en columnas (días) y, si se pisan, en carriles. */
export function montarCalendario(fincas: Finca[], eventos: Evento[], inicio: Date, dias: number): Fila[] {
  return fincas
    .map((finca) => {
      const libreDesde: number[] = [];
      const bloques = eventos
        .filter((e) => e.id_finca === finca.id && e.estado === 'activo')
        .map((evento) => ({ evento, dia: diasEntre(inicio, leerDia(evento.fecha_inicio)) }))
        .filter(({ dia }) => dia >= 0 && dia < dias)
        .sort((a, b) => a.dia - b.dia)
        .map(({ evento, dia }): Bloque => {
          const duracion = diasEntre(leerDia(evento.fecha_inicio), leerDia(evento.fecha_fin)) + 1;
          const ancho = Math.min(Math.max(ANCHO_MINIMO, duracion), dias - dia);
          let carril = libreDesde.findIndex((libre) => libre <= dia);
          if (carril < 0) carril = libreDesde.length;
          libreDesde[carril] = dia + ancho;

          const ocupadas = plazasOcupadas(evento);
          return { evento, columna: dia + 1, ancho, carril: carril + 1, ocupadas, lleno: Math.min(100, (ocupadas / evento.plazas_max) * 100) };
        });

      return { finca, bloques, carriles: Math.max(1, libreDesde.length) };
    })
    .filter((fila) => fila.finca.estado === 'activa' || fila.bloques.length > 0);
}
