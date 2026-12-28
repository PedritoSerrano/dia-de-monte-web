# Fuerza Natural: web

Web de Fuerza Natural, una plataforma de reservas en fincas cinegéticas. Cualquiera busca una jornada y reserva plaza; quien organiza gestiona sus fincas, sus jornadas y sus clientes.

- [API](https://github.com/PedritoSerrano/LaravelAPIPedroSerranoRomero) (Laravel), necesaria para que funcione
- [App móvil](https://github.com/PedritoSerrano/FuerzaNaturalMobile) para clientes y organizadores (Flutter)

![Buscador de jornadas](docs/buscar.jpg)

**Tecnologías:** Angular 21, TypeScript, RxJS, Leaflet, Karma y Jasmine. Sin librerías de componentes: el CSS es propio.

## Qué incluye

**Para quien reserva**

- Buscador de jornadas con plazas, por lugar, tipo, fecha y número de personas, con mapa y sin necesidad de cuenta.
- Página de cada finca y de cada organizador, para compartirlas.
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

Necesitas Node 22 y la [API en marcha](https://github.com/PedritoSerrano/LaravelAPIPedroSerranoRomero#instalación) en `http://localhost:8000`.

```bash
git clone https://github.com/PedritoSerrano/fuerza-natural-web.git
cd fuerza-natural-web/fuerza-natural-web
npm install
npm start
```

Abre `http://localhost:4200` y entra con cualquiera de las cuentas de ejemplo de la API.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm start` | Servidor de desarrollo |
| `npm run test:ci` | Tests en Chrome sin ventana |
| `npm run build` | Compilación de producción en `dist/` |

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

## Publicar en GitHub Pages

1. En **Settings > Pages**, elige **GitHub Actions** como origen.
2. En **Settings > Secrets and variables > Actions > Variables**, crea `API_URL` con la dirección de la API, terminada en `/api`.
3. Lanza el flujo **Publicar demo** o sube un cambio a `main`.

## Créditos

Mapas del [Instituto Geográfico Nacional](https://www.ign.es) (CC BY 4.0). Fotos de Wikimedia Commons: los autores están en la pantalla `/creditos`. Letra Instrument Sans (OFL) e iconos Phosphor (MIT).

## Autor

Pedro Serrano Romero
