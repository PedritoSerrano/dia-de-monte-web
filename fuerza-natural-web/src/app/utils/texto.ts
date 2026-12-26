/** Para buscar «cordoba» y encontrar «Córdoba». */
export function sinTildes(texto: string): string {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}
