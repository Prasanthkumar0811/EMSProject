import { Component, OnInit, inject } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth.service';
import { EmployeeService } from '../../core/employee.service';
import { Employee } from '../../core/models';
import { AvatarComponent } from '../../shared/avatar.component';
import { EmployeeOverviewComponent } from '../../shared/employee-overview/employee-overview.component';

@Component({
  selector: 'app-my-profile',
  imports: [
    TitleCasePipe,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    AvatarComponent,
    EmployeeOverviewComponent
  ],
  templateUrl: './my-profile.component.html'
})
export class MyProfileComponent implements OnInit {
  private employeeService = inject(EmployeeService);

  user = inject(AuthService).getUser();
  employee: Employee | null = null;
  loading = true;

  ngOnInit(): void {
    // Accounts without an employee record (e.g. the first admin) get a 404 here;
    // the page then just shows the basic account info.
    this.employeeService.getMyProfile().subscribe({
      next: (employee) => {
        this.employee = employee;
        this.loading = false;
      },
      error: () => (this.loading = false)
    });
  }
}
