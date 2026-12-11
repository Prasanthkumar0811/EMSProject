import { Routes } from '@angular/router';

import { authGuard } from './core/auth.guard';
import { AuthLayoutComponent } from './layout/auth-layout/auth-layout.component';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // Public pages
  {
    path: '',
    component: AuthLayoutComponent,
    children: [
      { path: 'login', loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent) },
      { path: 'forgot-password', loadComponent: () => import('./pages/forgot-password/forgot-password.component').then((m) => m.ForgotPasswordComponent) },
      { path: 'reset-password', loadComponent: () => import('./pages/reset-password/reset-password.component').then((m) => m.ResetPasswordComponent) },
      { path: 'accept-invitation', loadComponent: () => import('./pages/accept-invitation/accept-invitation.component').then((m) => m.AcceptInvitationComponent) }
    ]
  },

  // Logged-in pages (authGuard also checks the roles listed in `data`)
  {
    path: '',
    component: MainLayoutComponent,
    canActivateChild: [authGuard],
    children: [
      {
        path: 'dashboard',
        data: { roles: ['admin', 'manager'] },
        loadComponent: () => import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent)
      },
      {
        path: 'employees',
        data: { roles: ['admin', 'manager'] },
        loadComponent: () => import('./pages/employee-list/employee-list.component').then((m) => m.EmployeeListComponent)
      },
      {
        path: 'employees/new',
        data: { roles: ['admin'] },
        loadComponent: () => import('./pages/employee-form/employee-form.component').then((m) => m.EmployeeFormComponent)
      },
      {
        path: 'employees/:id',
        data: { roles: ['admin', 'manager'] },
        loadComponent: () => import('./pages/employee-detail/employee-detail.component').then((m) => m.EmployeeDetailComponent)
      },
      {
        path: 'employees/:id/edit',
        data: { roles: ['admin', 'manager'] },
        loadComponent: () => import('./pages/employee-form/employee-form.component').then((m) => m.EmployeeFormComponent)
      },
      {
        path: 'departments',
        data: { roles: ['admin', 'manager'] },
        loadComponent: () => import('./pages/department-list/department-list.component').then((m) => m.DepartmentListComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./pages/my-profile/my-profile.component').then((m) => m.MyProfileComponent)
      },
      {
        path: 'change-password',
        loadComponent: () => import('./pages/change-password/change-password.component').then((m) => m.ChangePasswordComponent)
      }
    ]
  },

  // Unknown URL
  { path: '**', redirectTo: 'login' }
];
