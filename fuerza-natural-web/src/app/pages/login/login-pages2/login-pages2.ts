import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.services';

@Component({
  selector: 'app-login-pages2',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login-pages2.html',
  styleUrl: './login-pages2.css',
})
export class LoginPages2 implements OnInit {
  registerForm!: FormGroup;
  loading = false;
  error: string | null = null;
  showPassword = false;
  showConfirmPassword = false;
  activeTab: 'candidate' | 'employer' = 'candidate';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(g: FormGroup) {
    return g.get('password')?.value === g.get('confirmPassword')?.value
      ? null : { 'mismatch': true };
  }

  get firstName() { return this.registerForm.get('firstName'); }
  get lastName() { return this.registerForm.get('lastName'); }
  get email() { return this.registerForm.get('email'); }
  get password() { return this.registerForm.get('password'); }
  get confirmPassword() { return this.registerForm.get('confirmPassword'); }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  setTab(tab: 'candidate' | 'employer'): void {
    this.activeTab = tab;
  }

  register(): void {
    if (this.registerForm.invalid) {
      Object.keys(this.registerForm.controls).forEach(key => {
        this.registerForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.loading = true;
    this.error = null;

    const { firstName, lastName, email, password, confirmPassword } = this.registerForm.value;
    const roleMap: Record<string, string> = {
      candidate: 'cazador',
      employer: 'propietario'
    };
    const data = {
      name: `${firstName} ${lastName}`,
      email,
      password,
      password_confirmation: confirmPassword,
      role: roleMap[this.activeTab] ?? 'visitante'
    };

    this.authService.register(data).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.loading = false;
        if (err.status === 409) {
          this.error = 'Este email ya está registrado';
        } else {
          this.error = 'Ha ocurrido un error. Por favor, intenta nuevamente.';
        }
        console.error('Error en registro:', err);
      }
    });
  }
}
