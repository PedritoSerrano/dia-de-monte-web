import { AngularNodeAppEngine, createNodeRequestHandler, isMainModule, writeResponseToNodeResponse } from '@angular/ssr/node';
import compression from 'compression';
import express from 'express';
import { join } from 'node:path';
import { environment } from './environments/environment';
import { URL_WEB } from './sitio.server';

const app = express();
const angular = new AngularNodeAppEngine({ allowedHosts: [new URL(URL_WEB).hostname, 'localhost'], trustProxyHeaders: true });
// Las fincas de la demo son inventadas: se pueden compartir, pero no deben salir en Google.
const demo = process.env['DEMO'] === 'true';

app.disable('x-powered-by');
app.use((req, res, next) => {
  // El proveedor recibe la conexión cifrada y dice en esta cabecera cómo llegó. En local no existe.
  if (URL_WEB.startsWith('https:')) {
    if (req.headers['x-forwarded-proto'] === 'http') {
      res.redirect(308, URL_WEB + req.originalUrl);
      return;
    }
    res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  // El calendario para otras webs es lo único que se puede meter en un <iframe>: repite la página del organizador,
  // así que tampoco va a Google. En el resto, nadie debe poder poner nuestros botones debajo de los suyos.
  const insertable = req.path.startsWith('/insertar/');
  if (!insertable) res.setHeader('Content-Security-Policy', "frame-ancestors 'self'");
  if (demo || insertable) res.setHeader('X-Robots-Tag', 'noindex');
  next();
});

app.use(compression());

app.get('/robots.txt', (_, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\n\nSitemap: ${URL_WEB}/sitemap.xml\n`);
});

app.get('/sitemap.xml', async (_, res) => {
  try {
    const [fincas, jornadas] = await Promise.all([todas('fincas'), todas('jornadas')]);
    const rutas = [
      '/',
      ...new Set(fincas.map((f) => `/organizador/${f.id_propietario}`)),
      ...fincas.map((f) => `/finca/${f.id}`),
      ...jornadas.map((j) => `/finca/${j.finca!.id}?jornada=${j.id}`),
    ];
    res.type('application/xml').send(
      '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
      + rutas.map((r) => `<url><loc>${URL_WEB}${r}</loc></url>`).join('\n') + '\n</urlset>\n');
  } catch {
    res.status(503).send('');
  }
});

app.use(express.static(join(import.meta.dirname, '../browser'), {
  index: false,
  redirect: false,
  setHeaders: (res, ruta) => {
    // Los que llevan la huella en el nombre no cambian nunca.
    res.setHeader('Cache-Control', /-[A-Z0-9]{8}\.\w+$/.test(ruta) ? 'public, max-age=31536000, immutable' : 'public, max-age=3600');
  },
}));

app.use((req, res, next) => {
  angular.handle(req).then((respuesta) => (respuesta ? writeResponseToNodeResponse(respuesta, res) : next())).catch(next);
});

if (isMainModule(import.meta.url)) {
  const puerto = process.env['PORT'] || 4000;
  app.listen(puerto, () => console.log(`Web en http://localhost:${puerto}`));
}

/** Lo usa el servidor de desarrollo de Angular. */
export const reqHandler = createNodeRequestHandler(app);

interface Ficha { id: number; id_propietario?: number; finca?: { id: number } }

async function todas(recurso: string): Promise<Ficha[]> {
  const lista: Ficha[] = [];
  for (let pagina = 1, ultima = 1; pagina <= ultima; pagina++) {
    const respuesta = await fetch(`${environment.apiUrl}/${recurso}?per_page=100&page=${pagina}`, {
      headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000),
    });
    if (!respuesta.ok) throw new Error(`La API responde ${respuesta.status}`);
    const { data, last_page } = await respuesta.json();
    lista.push(...data);
    ultima = last_page;
  }
  return lista;
}
