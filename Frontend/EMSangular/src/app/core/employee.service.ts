import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';

import { environment } from '../../environments/environment';
import { DashboardStats, Employee } from './models';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/employees`;

  // filters: search, department, status, sort, order, page, limit
  getEmployees(filters: Record<string, string | number>) {
    return this.http.get<{ data: Employee[]; totalEmployees: number }>(this.apiUrl, { params: filters });
  }

  getEmployee(id: string) {
    return this.http.get<{ data: Employee }>(`${this.apiUrl}/${id}`).pipe(map((res) => res.data));
  }

  getMyProfile() {
    return this.http.get<{ data: Employee }>(`${this.apiUrl}/profile`).pipe(map((res) => res.data));
  }

  // FormData because the request can include a profile photo
  createEmployee(formData: FormData) {
    return this.http.post<{ data: Employee; invitationEmailSent: boolean }>(this.apiUrl, formData);
  }

  updateEmployee(id: string, formData: FormData) {
    return this.http.put<{ data: Employee }>(`${this.apiUrl}/${id}`, formData).pipe(map((res) => res.data));
  }

  deleteEmployee(id: string) {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  updateStatus(id: string, isActive: boolean) {
    return this.http.patch(`${this.apiUrl}/${id}/status`, { isActive });
  }

  resendInvitation(id: string) {
    return this.http.post<{ message: string }>(`${this.apiUrl}/${id}/resend-invitation`, {});
  }

  getDashboardStats() {
    return this.http.get<{ data: DashboardStats }>(`${environment.apiUrl}/dashboard`).pipe(map((res) => res.data));
  }
}
