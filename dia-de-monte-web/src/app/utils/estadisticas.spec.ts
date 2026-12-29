import { Evento } from '../models/evento';
import { Reserva } from '../models/reserva';
import { ingresosPorMes, plazasOcupadas, sumarIngresos, variacion } from './estadisticas';

const reserva = (datos: Partial<Reserva>): Reserva => ({
  id_evento: 1, id_usuario: 1, metodo_pago: 'tarjeta', estado: 'confirmada',
  fecha_reserva: '2026-12-10T00:00:00.000000Z', numero_personas: 1, precio_total: '100.00', ...datos,
});

describe('estadísticas', () => {
  it('suma el total de cada reserva, sin pendientes ni canceladas', () => {
    expect(sumarIngresos([
      reserva({ precio_total: '300.00', numero_personas: 3 }),
      reserva({ estado: 'completada' }),
      reserva({ estado: 'pendiente' }),
      reserva({ estado: 'cancelada' }),
    ])).toBe(400);
  });

  it('deja a 0 un mes sin ingresos en vez de mostrar el total histórico', () => {
    const meses = ingresosPorMes([reserva({ fecha_reserva: '2026-11-02T00:00:00.000000Z' })], new Date(2026, 11, 23));

    expect(meses.length).toBe(6);
    expect(meses[4]).toEqual({ clave: '2026-11', total: 100 });
    expect(meses[5]).toEqual({ clave: '2026-12', total: 0 });
  });

  it('cruza bien el cambio de año', () => {
    expect(ingresosPorMes([], new Date(2027, 0, 31), 3).map((m) => m.clave)).toEqual(['2026-11', '2026-12', '2027-01']);
  });

  it('no inventa una variación si no hay mes anterior', () => {
    expect(variacion(50, 0)).toBeNull();
    expect(variacion(50, 100)).toBe(-50);
  });

  it('cuenta personas, no reservas, y descarta las canceladas', () => {
    const evento = { reservas: [reserva({ numero_personas: 4 }), reserva({ numero_personas: 9, estado: 'cancelada' })] } as Evento;
    expect(plazasOcupadas(evento)).toBe(4);
  });
});
