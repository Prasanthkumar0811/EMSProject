import { Component, OnInit, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth.service';
import { EmployeeService } from '../../core/employee.service';
import { Employee } from '../../core/models';
import { NotificationService } from '../../core/notification.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';
import { EmployeeOverviewComponent } from '../../shared/employee-overview/employee-overview.component';

@Component({
  selector: 'app-employee-detail',
  imports: [RouterLink, MatButtonModule, MatIconModule, MatProgressSpinnerModule, EmployeeOverviewComponent],
  templateUrl: './employee-detail.component.html'
})
export class EmployeeDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private dialog = inject(MatDialog);
  private employeeService = inject(EmployeeService);
  private notification = inject(NotificationService);
  private authService = inject(AuthService);

  employee: Employee | null = null;
  isAdmin = this.authService.getRole() === 'admin';

  ngOnInit(): void {
    this.loadEmployee();
  }

  loadEmployee(): void {
    const id = this.route.snapshot.paramMap.get('id')!;

    this.employeeService.getEmployee(id).subscribe({
      next: (employee) => (this.employee = employee),
      error: (error) => {
        this.notification.error(error);
        this.router.navigate(['/employees']);
      }
    });
  }

  // Admins can't deactivate or delete their own account
  isOwnAccount(): boolean {
    return this.employee?.user?._id === this.authService.getUser()?.id;
  }

  toggleStatus(employee: Employee): void {
    const activate = !employee.user?.isActive;

    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: activate ? 'Activate employee' : 'Deactivate employee',
          message: activate
            ? `${employee.name} will be able to log in again.`
            : `${employee.name} will be logged out and won't be able to log in.`,
          confirmText: activate ? 'Activate' : 'Deactivate'
        }
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (!confirmed) return;

        this.employeeService.updateStatus(employee._id, activate).subscribe({
          next: () => {
            this.notification.success(activate ? 'Employee activated' : 'Employee deactivated');
            this.loadEmployee();
          },
          error: (error) => this.notification.error(error)
        });
      });
  }

  resendInvitation(employee: Employee): void {
    this.employeeService.resendInvitation(employee._id).subscribe({
      next: (response) => this.notification.success(response.message),
      error: (error) => this.notification.error(error)
    });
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
            this.router.navigate(['/employees']);
          },
          error: (error) => this.notification.error(error)
        });
      });
  }
}
