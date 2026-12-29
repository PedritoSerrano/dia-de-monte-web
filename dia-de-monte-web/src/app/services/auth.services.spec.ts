import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, provideRouter } from '@angular/router';
import { adminGuard, panelGuard, sesionGuard } from '../guards/auth.guard';
import { AuthService } from './auth.services';

describe('sesión y permisos', () => {
  let auth: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideRouter([])] });
    auth = TestBed.inject(AuthService);
  });
  afterEach(() => localStorage.clear());

  const entrar = (user: object) => {
    localStorage.setItem('token', 'abc');
    localStorage.setItem('user', JSON.stringify(user));
  };
  const probar = (guarda: typeof panelGuard, url = '/reservas') => {
    const paso = TestBed.runInInjectionContext(() => guarda({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot));
    return paso === true ? true : TestBed.inject(Router).serializeUrl(paso as any);
  };

  it('solo vuelve a páginas de esta web', () => {
    entrar({ role: 'cazador' });

    expect(auth.destino('/finca/3?jornada=1')).toBe('/finca/3?jornada=1');
    for (const malo of ['//malo.com', '/\\malo.com', 'https://malo.com', 'javascript:alert(1)', null]) {
      expect(auth.destino(malo)).toBe('/mis-reservas');
    }
  });

  it('abre el panel a administradores y a quien tiene fincas', () => {
    entrar({ role: 'cazador', fincas_count: 0 });
    expect(probar(panelGuard)).toBe('/mis-reservas');

    for (const user of [{ role: 'admin' }, { role: 'propietario' }, { role: 'cazador', fincas_count: 1 }]) {
      entrar(user);
      expect(probar(panelGuard)).toBeTrue();
    }
  });

  it('un organizador no entra en la gestión de usuarios', () => {
    entrar({ role: 'propietario' });
    expect(probar(adminGuard)).toBe('/dashboard');
  });

  it('sin sesión lleva a entrar y recuerda la página', () => {
    expect(probar(sesionGuard, '/mis-reservas')).toBe('/entrar?volver=%2Fmis-reservas');
  });
});
