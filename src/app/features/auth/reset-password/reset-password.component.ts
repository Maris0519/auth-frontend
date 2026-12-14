
import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators
} from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './reset-password.component.html'
})
export class ResetPasswordComponent implements OnInit {

  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);

  private token = '';

  successMessage: string | null = null;

  status = signal<'form' | 'success' | 'error'>('form');
  errorMessage = signal<string>('');
  isSubmitting = signal<boolean>(false);

  // Compatibility with existing HTML
  isLoading = this.isSubmitting;
  error = this.errorMessage;

  resetForm = this.fb.group({
    newPassword: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).*$/)
      ]
    ],
    confirmPassword: ['', Validators.required]
  });

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParams['token'] || '';

    if (!this.token) {
      this.status.set('error');
      this.errorMessage.set(
        'Invalid reset link. Please request a new one.'
      );
    }
  }

  onSubmit(): void {
    this.errorMessage.set('');
    this.successMessage = null;

    if (!this.token) {
      this.status.set('error');
      this.errorMessage.set('Invalid reset link.');
      return;
    }

    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }

    const { newPassword, confirmPassword } = this.resetForm.value;

    if (newPassword !== confirmPassword) {
      this.errorMessage.set('Passwords do not match.');
      return;
    }

    this.isSubmitting.set(true);

    this.authService.resetPassword(
      this.token,
      newPassword!
    ).subscribe({

      next: (response) => {
        this.isSubmitting.set(false);
        this.successMessage =
          response.message || 'Your password has been reset successfully.';
        this.status.set('success');
        this.resetForm.reset();
      },

      error: (err) => {
        this.isSubmitting.set(false);

        this.status.set('form');

        this.errorMessage.set(
          err.error?.error?.message ||
          'Password reset failed. Please try again.'
        );
      }

    });
  }

  get f() {
    return this.resetForm.controls;
  }
}
