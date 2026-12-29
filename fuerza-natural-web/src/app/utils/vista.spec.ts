import { TestBed } from '@angular/core/testing';
import { FincaPublica, Jornada } from '../models/catalogo';
import { Cabecera } from '../shared/cabecera/cabecera';
import { reducirFoto } from './reducir-foto';
import { vistaFinca, vistaJornada, vistaOrganizador } from './vista';

const finca = {
  id: 3, nombre: 'Peña Escrita', ubicacion: 'Fuencaliente, Ciudad Real', precio_base: 400, especies: ['Venado'],
  imagenes: ['/storage/a.jpg'], organizador: { id: 7, nombre: 'Los Quejigos', whatsapp: null },
} as FincaPublica;
const jornada = {
  id: 9, tipo: 'monteria', fecha: '2027-01-17', precio: '450.00', plazas_libres: 0, cupo: '2 venados, jabalí libre.', detalles: null,
} as Jornada;

describe('lo que enseña un enlace', () => {
  it('de una jornada: día, precio, cupo y foto', () => {
    const v = vistaJornada(finca, jornada, 'https://web.es');
    expect(v.titulo).toBe('Montería en Peña Escrita, domingo 17 de enero');
    expect(v.descripcion).toBe('450 € por persona. Cupo: 2 venados, jabalí libre. Fuencaliente, Ciudad Real. Organiza Los Quejigos.');
    expect(v.imagen).toMatch(/^http.*\/storage\/a\.jpg$/);
    expect(JSON.stringify(v.datos)).toContain('SoldOut');
    expect(JSON.stringify(v.datos)).toContain('https://web.es/finca/3?jornada=9');
  });

  it('de una finca y de un organizador: la próxima fecha', () => {
    expect(vistaFinca(finca, [jornada], '').descripcion).toContain('Próxima jornada: domingo 17 de enero, 450 €');
    expect(vistaFinca(finca, [], '').descripcion).toContain('Desde 400 € por persona');
    const organizador = { id: 7, nombre: 'Los Quejigos', whatsapp: null, fincas: [finca], jornadas: [{ ...jornada, finca }] };
    expect(vistaOrganizador(organizador).descripcion).toBe('Una jornada abierta. La próxima, el domingo 17 de enero en Peña Escrita. Reserva directamente con el organizador.');
  });

  it('no deja que un texto cierre la etiqueta, y al cambiar de página no queda nada de la anterior', () => {
    const cabecera = TestBed.inject(Cabecera);
    cabecera.poner({ titulo: 'A', descripcion: '', ruta: '/a', datos: [{ name: '</script><b>' }] });
    const guion = document.head.querySelector('script[type="application/ld+json"]')!;
    expect(guion.innerHTML).not.toContain('</script>');
    expect(JSON.parse(guion.textContent!)[0].name).toBe('</script><b>');

    cabecera.poner({ titulo: 'B', descripcion: '', ruta: '/b' });
    expect(document.head.querySelector('script[type="application/ld+json"]')).toBeNull();
    expect(document.head.querySelectorAll('link[rel=canonical]').length).toBe(1);
    expect(document.head.querySelector('link[rel=canonical]')!.getAttribute('href')).toMatch(/\/b$/);
  });
});

it('reduce las fotos grandes a 1600 píxeles', async () => {
  const lienzo = Object.assign(document.createElement('canvas'), { width: 4000, height: 3000 });
  const png = await new Promise<Blob>((r) => lienzo.toBlob((b) => r(b!)));
  const foto = await reducirFoto(new File([png], 'IMG_1.PNG', { type: 'image/png' }));
  const mapa = await createImageBitmap(foto);
  expect([foto.name, foto.type, mapa.width, mapa.height]).toEqual(['IMG_1.jpg', 'image/jpeg', 1600, 1200]);

  const rota = new File(['x'], 'rota.jpg');
  expect(await reducirFoto(rota)).toBe(rota);
});
