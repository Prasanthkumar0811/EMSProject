import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';

import { environment } from '../../environments/environment';
import { User } from './models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = `${environment.apiUrl}/auth`;

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUser(): User | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  getRole(): string | undefined {
    return this.getUser()?.role;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  // Employees land on their profile, admins and managers on the dashboard
  getHomePage(): string {
    return this.getRole() === 'employee' ? '/profile' : '/dashboard';
  }

  login(email: string, password: string) {
    return this.http
      .post<{ data: { accessToken: string; user: User } }>(`${this.apiUrl}/login`, { email, password })
      .pipe(
        tap((response) => {
          localStorage.setItem('token', response.data.accessToken);
          localStorage.setItem('user', JSON.stringify(response.data.user));
        })
      );
  }

  logout(): void {
    // Tell the backend (ends the session there); we log out locally either way
    this.http.post(`${this.apiUrl}/logout`, {}).subscribe({ error: () => {} });
    this.clearSession();
  }

  clearSession(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }

  changePassword(currentPassword: string, newPassword: string) {
    return this.http
      .patch<{ data: { accessToken: string } }>(`${this.apiUrl}/change-password`, { currentPassword, newPassword })
      .pipe(
        // The backend issues a new token after a password change
        tap((response) => localStorage.setItem('token', response.data.accessToken))
      );
  }

  acceptInvitation(token: string, password: string) {
    return this.http.post(`${this.apiUrl}/accept-invitation`, { token, password });
  }

  forgotPassword(email: string) {
    return this.http.post(`${this.apiUrl}/forgot-password`, { email });
  }

  resetPassword(token: string, password: string) {
    return this.http.post(`${this.apiUrl}/reset-password`, { token, password });
  }
}
