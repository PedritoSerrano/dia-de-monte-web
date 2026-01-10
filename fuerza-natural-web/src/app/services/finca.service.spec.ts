import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { FincaService } from './finca.service';

describe('FincaService', () => {
  let service: FincaService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(FincaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have CRUD methods', () => {
    expect(service.getAll).toBeDefined();
    expect(service.getById).toBeDefined();
    expect(service.create).toBeDefined();
    expect(service.update).toBeDefined();
    expect(service.delete).toBeDefined();
  });
});
