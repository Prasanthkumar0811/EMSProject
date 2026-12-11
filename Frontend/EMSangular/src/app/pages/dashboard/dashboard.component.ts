import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { NgApexchartsModule } from 'ng-apexcharts';

import { AuthService } from '../../core/auth.service';
import { EmployeeService } from '../../core/employee.service';
import { DashboardStats } from '../../core/models';
import { NotificationService } from '../../core/notification.service';
import { AvatarComponent } from '../../shared/avatar.component';
import { StatCardComponent } from '../../shared/stat-card.component';

@Component({
  selector: 'app-dashboard',
  imports: [
    DatePipe,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    NgApexchartsModule,
    AvatarComponent,
    StatCardComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private employeeService = inject(EmployeeService);
  private notification = inject(NotificationService);

  isAdmin = inject(AuthService).getRole() === 'admin';
  stats: DashboardStats | null = null;
  loading = true;

  // ApexCharts settings, filled in once the data arrives
  departmentChart: any;
  statusChart: any;
  hiringChart: any;

  ngOnInit(): void {
    this.employeeService.getDashboardStats().subscribe({
      next: (stats) => {
        this.stats = stats;
        this.buildCharts(stats);
        this.loading = false;
      },
      error: (error) => {
        this.notification.error(error);
        this.loading = false;
      }
    });
  }

  private buildCharts(stats: DashboardStats): void {
    this.departmentChart = {
      series: [{ name: 'Employees', data: stats.departmentStats.map((dept) => dept.totalEmployees) }],
      chart: { type: 'bar', height: 300, toolbar: { show: false } },
      xaxis: { categories: stats.departmentStats.map((dept) => dept.departmentName) },
      plotOptions: { bar: { borderRadius: 6, columnWidth: '45%' } },
      colors: ['#2563eb']
    };

    this.statusChart = {
      series: [stats.activeEmployees, stats.inactiveEmployees],
      labels: ['Active', 'Inactive'],
      chart: { type: 'donut', height: 300 },
      legend: { position: 'bottom' },
      colors: ['#039855', '#d92d20']
    };

    this.hiringChart = {
      series: [{ name: 'New hires', data: stats.monthlyJoins.map((month) => month.count) }],
      chart: { type: 'area', height: 300, toolbar: { show: false } },
      xaxis: { categories: stats.monthlyJoins.map((month) => month.month) },
      stroke: { curve: 'smooth' },
      colors: ['#7a5af8']
    };
  }
}
