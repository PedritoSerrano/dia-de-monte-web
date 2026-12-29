import { Evento } from '../models/evento';
import { Finca } from '../models/finca';
import { lunes, montarCalendario } from './calendario';
import { claveDia, diasEntre, leerDia } from './fechas';

const finca = (datos: Partial<Finca> = {}) => ({ id: 1, nombre: 'Prueba', estado: 'activa', ...datos }) as Finca;
const jornada = (dia: string, datos: Partial<Evento> = {}) => ({
  id_finca: 1, tipo: 'rececho', estado: 'activo', fecha_inicio: `${dia}T00:00:00.000000Z`, fecha_fin: `${dia}T00:00:00.000000Z`, plazas_max: 4, reservas: [], ...datos,
}) as Evento;
const inicio = new Date(2026, 11, 21);

describe('calendario', () => {
  it('empieza en lunes, también si hoy es domingo', () => {
    expect(claveDia(lunes(new Date(2026, 11, 27)))).toBe('2026-12-21');
    expect(claveDia(lunes(new Date(2026, 11, 21)))).toBe('2026-12-21');
  });

  it('cuenta bien los días al cruzar el cambio de hora', () => {
    expect(diasEntre(leerDia('2027-03-27'), leerDia('2027-03-29'))).toBe(2);
  });

  it('coloca cada jornada en su día y deja fuera las que no caben en la vista', () => {
    const [fila] = montarCalendario([finca()], [jornada('2026-12-23'), jornada('2026-12-20'), jornada('2027-02-01')], inicio, 42);
    expect(fila.bloques.map((b) => b.columna)).toEqual([3]);
  });

  it('pone en otro carril las jornadas que se pisarían', () => {
    const [fila] = montarCalendario([finca()], [jornada('2026-12-24'), jornada('2026-12-23'), jornada('2026-12-26')], inicio, 42);
    expect(fila.bloques.map((b) => [b.columna, b.carril])).toEqual([[3, 1], [4, 2], [6, 1]]);
    expect(fila.carriles).toBe(2);
  });

  it('no se sale por la derecha el último día', () => {
    const [fila] = montarCalendario([finca()], [jornada('2027-01-31')], inicio, 42);
    expect(fila.bloques[0].columna + fila.bloques[0].ancho - 1).toBe(42);
  });

  it('oculta las fincas pausadas, salvo que tengan jornadas a la vista', () => {
    const pausada = finca({ estado: 'pausada' });
    expect(montarCalendario([pausada], [], inicio, 42).length).toBe(0);
    expect(montarCalendario([pausada], [jornada('2026-12-23')], inicio, 42).length).toBe(1);
  });
});
