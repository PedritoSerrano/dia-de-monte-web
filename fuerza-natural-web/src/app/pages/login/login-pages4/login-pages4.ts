import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-login-pages4',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login-pages4.html',
  styleUrl: './login-pages4.css',
})
export class LoginPages4 implements OnInit {
  forgotForm!: FormGroup;
  loading = false;
  success = false;
  error: string | null = null;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.forgotForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  get email() {
    return this.forgotForm.get('email');
  }

  resetPassword(): void {
    if (this.forgotForm.invalid) {
      this.forgotForm.get('email')?.markAsTouched();
      return;
    }

    this.loading = true;
    this.error = null;
    this.success = false;

    // Simular envío de email
    setTimeout(() => {
      this.loading = false;
      this.success = true;
    }, 1500);
  }
}
