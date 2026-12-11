import { Component, Input } from '@angular/core';
import { CurrencyPipe, DatePipe, TitleCasePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';

import { Employee } from '../../core/models';
import { AvatarComponent } from '../avatar.component';

// Read-only employee details, used by the Employee Detail and My Profile pages.
// Buttons placed inside the tag are shown in the header.
@Component({
  selector: 'app-employee-overview',
  imports: [CurrencyPipe, DatePipe, TitleCasePipe, MatCardModule, AvatarComponent],
  templateUrl: './employee-overview.component.html',
  styleUrl: './employee-overview.component.scss'
})
export class EmployeeOverviewComponent {
  @Input({ required: true }) employee!: Employee;
}
