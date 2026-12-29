import { ListaAsistentes, Reserva } from '../models/reserva';
import { csvDeAsistentes, filasDeAsistentes } from './asistentes';
import { estadoPago, nombreCliente } from './reserva';

const lista = {
  evento: {},
  reservas: [{
    id: 1, cliente: 'Miguel', telefono: '+34600', personas: 2, precio_total: '700.50', pagado: '200.00',
    asistentes: [{ nombre: '=SUMA(1)', documento: 'a"b', licencia: null, seguro: null }], puestos: ['3', '1'],
  }],
} as unknown as ListaAsistentes;

describe('lista de asistentes', () => {
  it('pone una fila por persona aunque falten sus datos', () => {
    const filas = filasDeAsistentes(lista);

    expect(filas.map((f) => [f.nombre, f.puesto, f.debe])).toEqual([['=SUMA(1)', '3', 500.5], ['', '1', null]]);
  });

  it('no deja que un nombre se convierta en fórmula en la hoja de cálculo', () => {
    const [, primera] = csvDeAsistentes(filasDeAsistentes(lista)).split('\r\n');

    expect(primera).toBe(`"3";"'=SUMA(1)";"a""b";"";"";"Miguel";"'+34600";500,5`);
  });
});

describe('estadoPago', () => {
  const reserva = (datos: Partial<Reserva>) => ({ estado: 'confirmada', precio_total: '100', senal: '30', pagado: '0', ...datos }) as Reserva;

  it('distingue señal pendiente, señal recibida, pagada y por devolver', () => {
    expect(estadoPago(reserva({}))).toBe('falta-senal');
    expect(estadoPago(reserva({ pagado: '30.00' }))).toBe('senal');
    expect(estadoPago(reserva({ pagado: '100.00' }))).toBe('pagada');
    expect(estadoPago(reserva({ pagado: '30', estado: 'cancelada' }))).toBe('devolver');
    expect(estadoPago(reserva({ senal: '0' }))).toBe('sin-senal');
  });

  it('usa el nombre que apuntó el organizador si no hay cuenta', () => {
    expect(nombreCliente(reserva({ nombre_cliente: 'Luis' }))).toBe('Luis');
  });
});
