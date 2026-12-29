const LADO = 1600;

/**
 * Las fotos del móvil pesan varios megas: tardan en verse y WhatsApp no las enseña al compartir el enlace.
 * Al volver a dibujarla se pierden también las coordenadas GPS que guarda la cámara.
 */
export async function reducirFoto(foto: File): Promise<File> {
  try {
    const mapa = await createImageBitmap(foto);
    const escala = Math.min(1, LADO / Math.max(mapa.width, mapa.height));
    const lienzo = document.createElement('canvas');
    lienzo.width = Math.round(mapa.width * escala);
    lienzo.height = Math.round(mapa.height * escala);
    const pincel = lienzo.getContext('2d')!;
    // JPG no tiene transparencia: sin fondo saldría negra.
    pincel.fillStyle = '#fff';
    pincel.fillRect(0, 0, lienzo.width, lienzo.height);
    pincel.drawImage(mapa, 0, 0, lienzo.width, lienzo.height);
    mapa.close();
    const datos = await new Promise<Blob | null>((listo) => lienzo.toBlob(listo, 'image/jpeg', 0.8));
    return datos ? new File([datos], foto.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : foto;
  } catch {
    // Si el navegador no sabe abrirla, decide la API.
    return foto;
  }
}
