import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/auth.service';
import { DepartmentService } from '../../core/department.service';
import { EmployeeService } from '../../core/employee.service';
import { Department } from '../../core/models';
import { NotificationService } from '../../core/notification.service';

// Used for both pages:
//   /employees/new       → add a new employee (admin only)
//   /employees/:id/edit  → edit an existing employee
@Component({
  selector: 'app-employee-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule
  ],
  templateUrl: './employee-form.component.html',
  styleUrl: './employee-form.component.scss'
})
export class EmployeeFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private employeeService = inject(EmployeeService);
  private departmentService = inject(DepartmentService);
  private notification = inject(NotificationService);

  employeeId = this.route.snapshot.paramMap.get('id'); // null when adding
  isAdmin = inject(AuthService).getRole() === 'admin';

  departments: Department[] = [];
  saving = false;

  photoFile: File | null = null;
  photoPreview: string | null = null;

  employeeForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^[+]?[\d\s-]{7,15}$/)]],
    age: [null as number | null, [Validators.min(18), Validators.max(100)]],
    department: ['', Validators.required],
    designation: ['', Validators.required],
    salary: [null as number | null, Validators.min(0)],
    joiningDate: [new Date()],
    role: ['employee']
  });

  ngOnInit(): void {
    this.departmentService.getDepartments().subscribe((departments) => (this.departments = departments));

    if (this.employeeId) {
      this.loadEmployee(this.employeeId);
    }
  }

  loadEmployee(id: string): void {
    this.employeeService.getEmployee(id).subscribe({
      next: (employee) => {
        this.employeeForm.patchValue({
          name: employee.name,
          email: employee.email,
          phone: employee.phone,
          age: employee.age ?? null,
          department: employee.department?._id ?? '',
          designation: employee.designation,
          salary: employee.salary ?? null,
          joiningDate: new Date(employee.joiningDate),
          role: employee.user?.role ?? 'employee'
        });

        if (employee.profileImage) {
          this.photoPreview = `${environment.uploadsUrl}/${employee.profileImage}`;
        }
      },
      error: (error) => {
        this.notification.error(error);
        this.router.navigate(['/employees']);
      }
    });
  }

  onPhotoSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      this.notification.error('The photo must be 5 MB or smaller.');
      return;
    }

    this.photoFile = file;
    this.photoPreview = URL.createObjectURL(file);
  }

  onSubmit(): void {
    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      return;
    }

    // The backend expects multipart form data because of the photo
    const formData = new FormData();
    const values = this.employeeForm.value;

    formData.append('name', values.name!);
    formData.append('email', values.email!);
    formData.append('phone', values.phone!);
    formData.append('department', values.department!);
    formData.append('designation', values.designation!);
    if (values.age) formData.append('age', String(values.age));
    if (values.salary) formData.append('salary', String(values.salary));
    if (values.joiningDate) formData.append('joiningDate', values.joiningDate.toISOString());
    if (this.isAdmin) formData.append('role', values.role!); // only admins can set roles
    if (this.photoFile) formData.append('profileImage', this.photoFile);

    this.saving = true;

    if (this.employeeId) {
      this.updateEmployee(this.employeeId, formData);
    } else {
      this.createEmployee(formData);
    }
  }

  private createEmployee(formData: FormData): void {
    this.employeeService.createEmployee(formData).subscribe({
      next: (response) => {
        if (response.invitationEmailSent) {
          this.notification.success('Employee created and invitation email sent');
        } else {
          this.notification.error('Employee created, but the invitation email could not be sent');
        }
        this.router.navigate(['/employees', response.data._id]);
      },
      error: (error) => {
        this.notification.error(error);
        this.saving = false;
      }
    });
  }

  private updateEmployee(id: string, formData: FormData): void {
    this.employeeService.updateEmployee(id, formData).subscribe({
      next: () => {
        this.notification.success('Employee updated');
        this.router.navigate(['/employees', id]);
      },
      error: (error) => {
        this.notification.error(error);
        this.saving = false;
      }
    });
  }
}
