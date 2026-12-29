import { isPlatformServer } from '@angular/common';
import { HttpInterceptorFn } from '@angular/common/http';
import { PLATFORM_ID, inject } from '@angular/core';
import { timeout } from 'rxjs';

/** En el servidor, si la API tarda, se envía la página sin datos y el navegador los vuelve a pedir. */
export const limiteInterceptor: HttpInterceptorFn = (req, next) =>
  isPlatformServer(inject(PLATFORM_ID)) ? next(req).pipe(timeout(8000)) : next(req);
