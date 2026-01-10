import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(AuthService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have login method', () => {
    expect(service.login).toBeDefined();
  });

  it('should have register method', () => {
    expect(service.register).toBeDefined();
  });

  it('should have logout method', () => {
    expect(service.logout).toBeDefined();
  });

  it('should have getToken method', () => {
    expect(service.getToken).toBeDefined();
  });

  it('should have isAuthenticated method', () => {
    expect(service.isAuthenticated).toBeDefined();
  });
});
