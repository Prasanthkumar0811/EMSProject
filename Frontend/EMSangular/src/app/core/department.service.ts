import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';

import { environment } from '../../environments/environment';
import { Department } from './models';

@Injectable({ providedIn: 'root' })
export class DepartmentService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/departments`;

  // By default only active departments are returned
  getDepartments(includeInactive = false) {
    return this.http
      .get<{ data: Department[] }>(this.apiUrl, { params: { includeInactive } })
      .pipe(map((res) => res.data));
  }

  createDepartment(department: Partial<Department>) {
    return this.http.post(this.apiUrl, department);
  }

  updateDepartment(id: string, department: Partial<Department>) {
    return this.http.put(`${this.apiUrl}/${id}`, department);
  }

  deleteDepartment(id: string) {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
