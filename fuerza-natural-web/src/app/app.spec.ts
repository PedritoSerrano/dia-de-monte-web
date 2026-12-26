import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('no ofrece una página para crear cuentas de administrador', () => {
    expect(routes.some((ruta) => ruta.path === 'create-account')).toBeFalse();
  });

  it('la portada y las fincas se ven sin cuenta; el panel, no', async () => {
    localStorage.clear();
    const router = TestBed.inject(Router);

    for (const url of ['/', '/finca/3', '/organizador/1', '/privacidad']) {
      await router.navigateByUrl(url);
      expect(router.url).toBe(url);
    }
    await router.navigateByUrl('/dashboard');
    expect(router.url).toBe('/entrar?volver=%2Fdashboard');
  });
});
