
import {
  HttpInterceptorFn,
  HttpErrorResponse
} from '@angular/common/http';

import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {

      const isAuthRequest =
        req.url.includes('/auth/login') ||
        req.url.includes('/auth/register') ||
        req.url.includes('/auth/forgot-password') ||
        req.url.includes('/auth/reset-password') ||
        req.url.includes('/auth/verify-email');

      if (error.status === 401 && !isAuthRequest) {
        authService.logout();

        router.navigate(['/auth/login'], {
          queryParams: { returnUrl: req.url }
        });
      }

      if (error.status === 403) {
        console.error(
          'Access denied:',
          error.error?.error?.message
        );
      }

      return throwError(() => error);
    })
  );
};
