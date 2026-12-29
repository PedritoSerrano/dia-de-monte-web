import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Finca } from '../models/finca';
import { FincaService } from './finca.services';

describe('FincaService', () => {
  it('pide todas las páginas, no solo la primera', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    localStorage.setItem('user', '{"role":"admin"}');
    const backend = TestBed.inject(HttpTestingController);
    let fincas: Finca[] = [];
    TestBed.inject(FincaService).getAll().subscribe((f) => (fincas = f));

    for (const page of [1, 2]) {
      backend.expectOne((r) => r.params.get('page') === String(page)).flush({ data: [{ id: page }], current_page: page, last_page: 2 });
    }

    expect(fincas.map((f) => f.id)).toEqual([1, 2]);
    backend.verify();
    localStorage.clear();
  });

  it('un organizador solo pide las suyas', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    TestBed.inject(FincaService).getAll().subscribe();

    TestBed.inject(HttpTestingController).expectOne((r) => r.url.endsWith('/mis-fincas')).flush([]);
    expect().nothing();
  });
});
