import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { authInterceptor } from './auth.interceptors';

describe('authInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    router = jasmine.createSpyObj<Router>('Router', ['navigate'], { url: '/reservas' });
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: Router, useValue: router },
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    localStorage.setItem('token', 'abc');
    localStorage.setItem('user', '{}');
  });

  afterEach(() => {
    backend.verify();
    localStorage.clear();
  });

  it('envía el token en cada petición', () => {
    http.get('/api/usuarios').subscribe();

    const peticion = backend.expectOne('/api/usuarios');
    expect(peticion.request.headers.get('Authorization')).toBe('Bearer abc');
    peticion.flush([]);
  });

  it('cierra la sesión y vuelve al login ante un 401', () => {
    http.get('/api/usuarios').subscribe({ error: () => {} });
    backend.expectOne('/api/usuarios').flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(localStorage.getItem('token')).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/entrar'], { queryParams: { volver: '/reservas' } });
  });

  it('mantiene la sesión ante un 403', () => {
    http.get('/api/usuarios').subscribe({ error: () => {} });
    backend.expectOne('/api/usuarios').flush(null, { status: 403, statusText: 'Forbidden' });

    expect(localStorage.getItem('token')).toBe('abc');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
