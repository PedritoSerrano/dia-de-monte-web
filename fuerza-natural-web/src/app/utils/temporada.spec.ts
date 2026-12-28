import { strToU8, zipSync } from 'fflate';
import { leerArchivo, leerTexto } from './hoja-calculo';
import { leerFecha, leerNumero, leerTemporada } from './temporada';

const HOY = new Date(2026, 11, 28);

describe('leerFecha', () => {
  const casos: [string | number, string][] = [
    ['17/01/2027', '2027-01-17'], ['17-1-27', '2027-01-17'], ['2027-01-17', '2027-01-17'], ['17/01/2027 9:30', '2027-01-17'],
    ['Sábado, 17 de enero de 2027', '2027-01-17'], ['17-ene', '2027-01-17'], ['17 enero', '2027-01-17'], ['17/1', '2027-01-17'],
    ['15 nov', '2026-11-15'], ['6 sept 2027', '2027-09-06'], [46404, '2027-01-17'], [46404.4, '2027-01-17'],
    ['31/02/2027', ''], ['por confirmar', ''], ['', ''], [450, ''],
  ];
  casos.forEach(([valor, dia]) => it(`${valor} es ${dia || 'desconocida'}`, () => expect(leerFecha(valor, HOY)).toBe(dia)));
});

describe('leerNumero', () => {
  const casos: [string | number, number | null][] = [
    ['450 €', 450], ['1.250,50 €', 1250.5], ['2.650', 2650], ['1,250.50', 1250.5], ['99.9', 99.9], ['30 puestos', 30], [370, 370], ['Consultar', null], ['', null],
  ];
  casos.forEach(([valor, numero]) => it(`${valor} es ${numero}`, () => expect(leerNumero(valor)).toBe(numero)));
});

describe('leerTemporada', () => {
  it('encuentra los títulos aunque haya un rótulo encima y se llamen de otra manera', () => {
    const temporada = leerTemporada([
      ['MONTERÍAS TEMPORADA 2026-27'], [],
      ['DÍA', 'MANCHA', 'FINCA', 'Término', 'Provincia', 'Nº PUESTOS', 'Tipo de finca', 'Precio reserva', 'Precio', 'Especies', 'Rehalas'],
      ['17/01/2027', 'La Umbría', 'Peña Escrita', 'Fuencaliente', 'Ciudad Real', 45, 'Cerrada', '45 €', '450 €', 'venado, JABALÍ y muflón', 12],
      [], ['', '', 'TOTAL', '', '', 45],
    ], HOY)!;

    expect(temporada.sinUsar).toEqual(['Precio reserva', 'Rehalas']);
    expect(temporada.filas.length).toBe(1);
    expect(temporada.filas[0]).toEqual(jasmine.objectContaining({
      finca: 'Peña Escrita', ubicacion: 'Fuencaliente, Ciudad Real', fecha: '2027-01-17', tipo: 'monteria', precio: 450, plazas_max: 45,
      terreno: 'cercado', especies: ['Venado', 'Jabalí', 'Muflón'], detalles: 'Mancha: La Umbría',
    }));
  });

  it('no pierde un texto demasiado largo', () => {
    const largo = 'a'.repeat(300);
    const fila = leerTemporada([['Fecha', 'Finca', 'Cupo'], ['17/01/2027', 'El Tajo', largo]], HOY)!.filas[0];
    expect(fila.cupo.length).toBe(200);
    expect(fila.detalles).toContain(largo);
  });

  it('sin finca o sin fecha no se puede leer', () => {
    expect(leerTemporada([['Nombre', 'Teléfono'], ['Pepe', '600']], HOY)).toBeNull();
  });
});

describe('leer hojas de cálculo', () => {
  it('separa celdas pegadas y CSV con comillas', () => {
    expect(leerTexto('Fecha\tFinca\r\n17/1\t"Dos\nlíneas"\r\n')).toEqual([['Fecha', 'Finca'], ['17/1', 'Dos\nlíneas'], ['']]);
    expect(leerTexto('\uFEFFFinca;Cupo\n"El ""Tajo""";2, y jabalí')).toEqual([['Finca', 'Cupo'], ['El "Tajo"', '2, y jabalí']]);
  });

  it('un CSV de Excel en español conserva las tildes', async () => {
    const libro = await leerArchivo(new File([new Uint8Array([0x50, 0x65, 0xf1, 0x61])], 'a.csv'));
    expect(libro.hojas).toEqual([[['Peña']]]);
  });

  it('un .xlsx respeta los huecos entre columnas', async () => {
    const hoja = '<worksheet xmlns="x"><sheetData><row><c r="A1" t="s"><v>0</v></c><c r="C1"><v>46404</v></c></row>'
      + '<row><c r="B2" t="inlineStr"><is><t>Hola</t></is></c></row></sheetData></worksheet>';
    const zip = zipSync({
      'xl/worksheets/sheet1.xml': strToU8(hoja),
      'xl/sharedStrings.xml': strToU8('<sst xmlns="x"><si><r><t>Pe</t></r><r><t>ña</t></r></si></sst>'),
      'xl/workbook.xml': strToU8('<workbook xmlns="x"><workbookPr/></workbook>'),
    });
    const libro = await leerArchivo(new File([zip as BlobPart], 'a.xlsx'));
    expect(libro).toEqual({ hojas: [[['Peña', '', 46404], ['', 'Hola']]], desde1904: false });
  });

  it('explica por qué no puede abrir un Excel antiguo', async () => {
    await expectAsync(leerArchivo(new File([new Uint8Array([0xd0, 0xcf, 1])], 'a.xls'))).toBeRejectedWithError(/guárdalo como .xlsx/);
  });
});
