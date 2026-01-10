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

  it('should have getAll method', () => {
    expect(service.getAll).toBeDefined();
  });

  it('should have getById method', () => {
    expect(service.getById).toBeDefined();
  });

  it('should have create method', () => {
    expect(service.create).toBeDefined();
  });

  it('should have update method', () => {
    expect(service.update).toBeDefined();
  });

  it('should have delete method', () => {
    expect(service.delete).toBeDefined();
  });
});
