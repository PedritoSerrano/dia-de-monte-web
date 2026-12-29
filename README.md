# Día de Monte: web

Web de Día de Monte, una plataforma de reservas en fincas cinegéticas. Cualquiera busca una jornada y reserva plaza; quien organiza gestiona sus fincas, sus jornadas y sus clientes.

- [API](https://github.com/PedritoSerrano/dia-de-monte-api) (Laravel), necesaria para que funcione
- [App móvil](https://github.com/PedritoSerrano/dia-de-monte-app) para clientes y organizadores (Flutter)

![Buscador de jornadas](docs/buscar.jpg)

**Tecnologías:** Angular 21, TypeScript, RxJS, Leaflet, Karma y Jasmine. Sin librerías de componentes: el CSS es propio.

## Qué incluye

**Para quien reserva**

- Buscador de jornadas con plazas, por lugar, tipo, fecha y número de personas, con mapa y sin necesidad de cuenta.
- Página de cada finca y de cada organizador, para compartirlas. Al pegar el enlace en WhatsApp se ven la foto, la fecha, el precio y el cupo.
- Botón de WhatsApp para preguntar al organizador, si él pone su número. El mensaje ya dice de qué jornada se trata.
- Calendario para la web del propio organizador: copia un código desde **Fincas > Poner en mi web** y se actualiza solo.
- Reservas propias: datos de los asistentes, cómo pagar, puesto que ha tocado y cancelación con su plazo.

**Para quien organiza**

- **Calendario:** seis semanas con todas las fincas y sus plazas ocupadas. Se crean, editan y cancelan jornadas.
- **Carga desde Excel:** sube la hoja que ya usa el organizador, la revisa y publica la temporada entera. El archivo se lee en el navegador.
- **Reservas:** aceptar o rechazar, apuntar las que llegan por teléfono y anotar lo cobrado.
- **Asistentes:** DNI, licencia y seguro de cada persona, sorteo de puestos, impresión y descarga para Excel.
- **Fincas:** datos, fotos, punto en el mapa, señal, plazo de cancelación y forma de pago.

![Calendario de jornadas por finca](docs/calendario.jpg)

![Lista de asistentes con sus puestos](docs/asistentes.jpg)

El administrador gestiona además todas las fincas y las cuentas de usuario. Los permisos se comprueban en la API; la web solo adapta lo que muestra.

El dinero va directo del cliente al organizador: la plataforma no cobra, solo lleva la cuenta.

## Puesta en marcha

Necesitas Node 22 y la [API en marcha](https://github.com/PedritoSerrano/dia-de-monte-api#instalación) en `http://localhost:8000`.

```bash
git clone https://github.com/PedritoSerrano/dia-de-monte-web.git
cd dia-de-monte-web/fuerza-natural-web
npm install
npm start
```

Abre `http://localhost:4200` y entra con cualquiera de las cuentas de ejemplo de la API.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm start` | Servidor de desarrollo. Pinta todo en el navegador |
| `npm run test:ci` | Tests en Chrome sin ventana |
| `npm run build` | Compilación de producción en `dist/` |
| `npm run servir` | Sirve esa compilación en el puerto 4000, con las páginas públicas generadas en el servidor |

La dirección de la API se fija al compilar:

```bash
npx ng build --define "API_URL='https://mi-api.example.com/api'"
```

## Organización

```
src/app/
  guards/         acceso según la sesión y el rol
  interceptors/   añade el token y cierra la sesión si caduca
  services/       llamadas a la API
  shared/         mapa, fotos y avisos
  utils/          cálculos de ingresos, ocupación y calendario, con sus tests
  pages/          una carpeta por pantalla
```

## Publicar

Las páginas públicas (portada, fincas y organizadores) se generan en el servidor, para que WhatsApp enseñe la foto, la fecha y el precio al pegar un enlace y para que Google las encuentre. El panel se pinta en el navegador. Por eso hace falta un servidor con Node: no basta con un alojamiento de archivos.

```bash
docker build --build-arg API_URL=https://mi-api.example.com/api -t fuerza-natural-web fuerza-natural-web
docker run -p 4000:4000 -e URL_WEB=http://localhost:4000 fuerza-natural-web
```

| Variable | Para qué |
| --- | --- |
| `API_URL` | Dirección de la API, terminada en `/api`. Se fija al compilar |
| `URL_WEB` | Dirección pública de la web. En Render no hace falta si usas la suya |
| `DEMO` | Con `true`, pide a los buscadores que no guarden las fincas de ejemplo |

La demo en Render se crea junto con la API: está explicado en [su README](https://github.com/PedritoSerrano/dia-de-monte-api#demo-en-render).

## Créditos

Mapas del [Instituto Geográfico Nacional](https://www.ign.es) (CC BY 4.0). Fotos de Wikimedia Commons: los autores están en la pantalla `/creditos`. Letra Instrument Sans (OFL) e iconos Phosphor (MIT).

## Autor

Pedro Serrano Romero
