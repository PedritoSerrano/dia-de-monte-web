import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.services';

@Component({
  selector: 'app-login-pages',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login-pages.html',
  styleUrl: './login-pages.css',
})
export class LoginPages implements OnInit {
  loginForm!: FormGroup;
  loading = false;
  error: string | null = null;
  showPassword = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  get email() {
    return this.loginForm.get('email');
  }

  get password() {
    return this.loginForm.get('password');
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  login(): void {
    if (this.loginForm.invalid) {
      Object.keys(this.loginForm.controls).forEach(key => {
        this.loginForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.loading = true;
    this.error = null;

    const { email, password } = this.loginForm.value;

    this.authService.login(email, password).subscribe({
      next: (response) => {
        this.loading = false;
        if (this.authService.isSuspended()) {
          this.authService.clearLocalSession();
          this.error = 'Tu cuenta está suspendida. Contacta con el soporte para más información.';
          return;
        }
        if (!this.authService.isAdmin()) {
          this.authService.clearLocalSession();
          this.error = 'Acceso denegado. Solo los administradores pueden acceder a esta plataforma.';
          return;
        }
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        console.error('Error en login:', err);
        
        if (err.status === 401 || err.status === 422) {
          this.error = 'Email o contraseña incorrectos';
        } else if (err.status === 0) {
          this.error = 'No se pudo conectar al servidor. Verifica que el backend esté ejecutándose en http://localhost:8000';
        } else if (err.status === 404) {
          this.error = 'El endpoint de login no existe. Verifica la configuración del API.';
        } else if (err.status >= 500) {
          this.error = 'Error del servidor. Por favor, intenta más tarde.';
        } else {
          this.error = err.error?.message || 'Ha ocurrido un error. Por favor, intenta nuevamente.';
        }
      }
    });
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: (err) => {
        console.error(err);
        this.router.navigate(['/login']);
      }
    });
  }
}
