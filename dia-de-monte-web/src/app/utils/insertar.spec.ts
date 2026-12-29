import { diasDelMes, sumarMeses } from './mes';
import { enlaceWhatsapp } from './whatsapp';

describe('calendario para otra web y WhatsApp', () => {
  it('el mes empieza en lunes y tiene todos sus días', () => {
    const febrero = diasDelMes('2027-02');
    expect(febrero.length).toBe(28);
    expect(febrero[0]).toBe('2027-02-01');
    const agosto = diasDelMes('2027-08');
    expect(agosto.slice(0, 7)).toEqual([null, null, null, null, null, null, '2027-08-01']);
    expect(agosto.at(-1)).toBe('2027-08-31');
  });

  it('pasa de un año a otro', () => {
    expect(sumarMeses('2026-12', 1)).toBe('2027-01');
    expect(sumarMeses('2027-01', -1)).toBe('2026-12');
  });

  it('el mensaje de WhatsApp conserva tildes y direcciones', () => {
    const url = new URL(enlaceWhatsapp('34600111213', 'Montería & más: https://web.es/finca/3?jornada=9'));
    expect(url.pathname).toBe('/34600111213');
    expect(url.searchParams.get('text')).toBe('Montería & más: https://web.es/finca/3?jornada=9');
  });
});
