
import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './verify-email.component.html'
})
export class VerifyEmailComponent implements OnInit {

  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);

  status = signal<'loading' | 'success' | 'error'>('loading');
  message = signal<string>('');

  ngOnInit(): void {
    const token = this.route.snapshot.queryParams['token'];

    if (!token || typeof token !== 'string') {
      this.status.set('error');
      this.message.set(
        'Invalid verification link. Please request a new one.'
      );
      return;
    }

    this.authService.verifyEmail(token).subscribe({
      next: (response) => {
        this.status.set('success');
        this.message.set(
          response.message ||
          'Your email has been verified successfully.'
        );
      },

      error: (err) => {
        this.status.set('error');
        this.message.set(
          err.error?.error?.message ||
          'Email verification failed. Please try again.'
        );
      }
    });
  }
}
