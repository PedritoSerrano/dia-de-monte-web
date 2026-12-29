/** Dirección pública de la web. Render la da hecha; con dominio propio se pone en URL_WEB. */
export const URL_WEB = (process.env['URL_WEB'] || process.env['RENDER_EXTERNAL_URL'] || `http://localhost:${process.env['PORT'] || 4000}`).replace(/\/+$/, '');
