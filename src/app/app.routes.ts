
import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [

  // AUTHENTICATION ROUTES
  {
    path: 'auth',
    canActivate: [guestGuard],
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/login/login.component')
            .then(m => m.LoginComponent)
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./features/auth/register/register.component')
            .then(m => m.RegisterComponent)
      },
      {
        path: 'forgot-password',
        loadComponent: () =>
          import('./features/auth/forgot-password/forgot-password.component')
            .then(m => m.ForgotPasswordComponent)
      }
    ]
  },

  // RESET PASSWORD
  {
    path: 'reset-password',
    loadComponent: () =>
      import('./features/auth/reset-password/reset-password.component')
        .then(m => m.ResetPasswordComponent)
  },

  // EMAIL VERIFICATION
  {
    path: 'verify-email',
    loadComponent: () =>
      import('./features/auth/verify-email/verify-email.component')
        .then(m => m.VerifyEmailComponent)
  },

  // ADMIN USER MANAGEMENT
  {
    path: 'admin/users',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./features/admin/admin-users/admin-users.component')
        .then(m => m.AdminUsersComponent)
  },

  // ADMIN TASK MANAGEMENT
  {
    path: 'admin/tasks',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./features/admin/admin-tasks/admin-tasks.component')
        .then(m => m.AdminTasksComponent)
  },

  // ADMIN DASHBOARD
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./features/admin/admin-dashboard/admin-dashboard.component')
        .then(m => m.AdminDashboardComponent)
  },

  // USER DASHBOARD
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/dashboard/dashboard.component')
        .then(m => m.DashboardComponent)
  },

  // DEFAULT ROUTE
  {
    path: '',
    redirectTo: 'auth/login',
    pathMatch: 'full'
  },

  // PAGE NOT FOUND
  {
    path: '**',
    redirectTo: 'auth/login'
  }

];
