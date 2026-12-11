import { Component, OnInit, inject } from '@angular/core';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { Router, RouterLink } from '@angular/router';
import { debounceTime } from 'rxjs';

import { AuthService } from '../../core/auth.service';
import { DepartmentService } from '../../core/department.service';
import { EmployeeService } from '../../core/employee.service';
import { Department, Employee } from '../../core/models';
import { NotificationService } from '../../core/notification.service';
import { AvatarComponent } from '../../shared/avatar.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';

@Component({
  selector: 'app-employee-list',
  imports: [
    DatePipe,
    TitleCasePipe,
    RouterLink,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatMenuModule,
    MatPaginatorModule,
    MatProgressBarModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    AvatarComponent
  ],
  templateUrl: './employee-list.component.html',
  styleUrl: './employee-list.component.scss'
})
export class EmployeeListComponent implements OnInit {
  private employeeService = inject(EmployeeService);
  private departmentService = inject(DepartmentService);
  private notification = inject(NotificationService);
  private dialog = inject(MatDialog);
  private router = inject(Router);

  isAdmin = inject(AuthService).getRole() === 'admin';
  displayedColumns = ['name', 'employeeId', 'department', 'designation', 'role', 'status', 'joiningDate', 'actions'];

  employees: Employee[] = [];
  departments: Department[] = [];
  totalEmployees = 0;
  loading = false;

  // Filters, sorting and paging (sent to the backend)
  searchControl = new FormControl('');
  selectedDepartment = '';
  selectedStatus = '';
  sortField = 'createdAt';
  sortOrder = 'desc';
  page = 1;
  pageSize = 10;

  ngOnInit(): void {
    this.loadEmployees();
    this.departmentService.getDepartments().subscribe((departments) => (this.departments = departments));

    // Search after the user stops typing for 400ms
    this.searchControl.valueChanges.pipe(debounceTime(400)).subscribe(() => {
      this.page = 1;
      this.loadEmployees();
    });
  }

  loadEmployees(): void {
    this.loading = true;

    const filters = {
      search: this.searchControl.value ?? '',
      department: this.selectedDepartment,
      status: this.selectedStatus,
      sort: this.sortField,
      order: this.sortOrder,
      page: this.page,
      limit: this.pageSize
    };

    this.employeeService.getEmployees(filters).subscribe({
      next: (response) => {
        this.employees = response.data;
        this.totalEmployees = response.totalEmployees;
        this.loading = false;
      },
      error: (error) => {
        this.notification.error(error);
        this.loading = false;
      }
    });
  }

  onFilterChange(): void {
    this.page = 1;
    this.loadEmployees();
  }

  onSortChange(sort: Sort): void {
    // When the sort is cleared, go back to "newest first"
    this.sortField = sort.direction ? sort.active : 'createdAt';
    this.sortOrder = sort.direction || 'desc';
    this.loadEmployees();
  }

  onPageChange(event: PageEvent): void {
    this.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadEmployees();
  }

  openEmployee(employee: Employee): void {
    this.router.navigate(['/employees', employee._id]);
  }

  deleteEmployee(employee: Employee): void {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: 'Delete employee',
          message: `Delete ${employee.name}? This cannot be undone.`,
          confirmText: 'Delete'
        }
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (!confirmed) return;

        this.employeeService.deleteEmployee(employee._id).subscribe({
          next: () => {
            this.notification.success('Employee deleted');
            this.loadEmployees();
          },
          error: (error) => this.notification.error(error)
        });
      });
  }
}
