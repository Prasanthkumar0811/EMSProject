import { Component, OnInit, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTableModule } from '@angular/material/table';

import { AuthService } from '../../core/auth.service';
import { DepartmentService } from '../../core/department.service';
import { Department } from '../../core/models';
import { NotificationService } from '../../core/notification.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';
import { DepartmentDialogComponent } from '../department-dialog/department-dialog.component';

@Component({
  selector: 'app-department-list',
  imports: [MatButtonModule, MatCardModule, MatIconModule, MatMenuModule, MatSlideToggleModule, MatTableModule],
  templateUrl: './department-list.component.html',
  styleUrl: './department-list.component.scss'
})
export class DepartmentListComponent implements OnInit {
  private departmentService = inject(DepartmentService);
  private notification = inject(NotificationService);
  private dialog = inject(MatDialog);

  isAdmin = inject(AuthService).getRole() === 'admin';
  displayedColumns = ['name', 'description', 'employeeCount', 'status', 'actions'];

  departments: Department[] = [];
  showInactive = false;

  ngOnInit(): void {
    this.loadDepartments();
  }

  loadDepartments(): void {
    this.departmentService.getDepartments(this.showInactive).subscribe({
      next: (departments) => (this.departments = departments),
      error: (error) => this.notification.error(error)
    });
  }

  toggleShowInactive(): void {
    this.showInactive = !this.showInactive;
    this.loadDepartments();
  }

  // Pass a department to edit it, or nothing to add a new one
  openDialog(department: Department | null = null): void {
    this.dialog
      .open(DepartmentDialogComponent, { data: department, width: '450px' })
      .afterClosed()
      .subscribe((formValues) => {
        if (!formValues) return; // dialog was cancelled

        const request = department
          ? this.departmentService.updateDepartment(department._id, formValues)
          : this.departmentService.createDepartment(formValues);

        request.subscribe({
          next: () => {
            this.notification.success(department ? 'Department updated' : 'Department created');
            this.loadDepartments();
          },
          error: (error) => this.notification.error(error)
        });
      });
  }

  toggleStatus(department: Department): void {
    this.departmentService.updateDepartment(department._id, { isActive: !department.isActive }).subscribe({
      next: () => {
        this.notification.success(department.isActive ? 'Department deactivated' : 'Department activated');
        this.loadDepartments();
      },
      error: (error) => this.notification.error(error)
    });
  }

  deleteDepartment(department: Department): void {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: { title: 'Delete department', message: `Delete "${department.name}"?`, confirmText: 'Delete' }
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (!confirmed) return;

        // The backend refuses if the department still has employees, and explains why
        this.departmentService.deleteDepartment(department._id).subscribe({
          next: () => {
            this.notification.success('Department deleted');
            this.loadDepartments();
          },
          error: (error) => this.notification.error(error)
        });
      });
  }
}
