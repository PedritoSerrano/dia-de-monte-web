import { ApplicationConfig, mergeApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { URL_WEB } from '../sitio.server';
import { appConfig } from './app.config';
import { rutasServidor } from './app.routes.server';
import { SITIO } from './shared/cabecera/sitio';

const soloServidor: ApplicationConfig = {
  providers: [provideServerRendering(withRoutes(rutasServidor)), { provide: SITIO, useValue: URL_WEB }],
};

export const config = mergeApplicationConfig(appConfig, soloServidor);
