import { Component, inject } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { TitleCasePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from '../../core/auth.service';
import { AvatarComponent } from '../../shared/avatar.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';

// Layout for logged-in pages: side navigation + top toolbar + page content.
@Component({
  selector: 'app-main-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    TitleCasePipe,
    MatSidenavModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    AvatarComponent
  ],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss'
})
export class MainLayoutComponent {
  private authService = inject(AuthService);
  private dialog = inject(MatDialog);

  user = this.authService.getUser();
  isMobile = false;

  // Sidebar links; each one is shown only to the listed roles
  menuItems = [
    { label: 'Dashboard', icon: 'dashboard', link: '/dashboard', roles: ['admin', 'manager'] },
    { label: 'Employees', icon: 'groups', link: '/employees', roles: ['admin', 'manager'] },
    { label: 'Departments', icon: 'apartment', link: '/departments', roles: ['admin', 'manager'] },
    { label: 'My Profile', icon: 'account_circle', link: '/profile', roles: ['admin', 'manager', 'employee'] },
    { label: 'Change Password', icon: 'lock_reset', link: '/change-password', roles: ['admin', 'manager', 'employee'] }
  ].filter((item) => item.roles.includes(this.user?.role ?? ''));

  constructor() {
    // On small screens the sidebar slides over the page instead of staying open
    inject(BreakpointObserver)
      .observe('(max-width: 959px)')
      .subscribe((result) => (this.isMobile = result.matches));
  }

  logout(): void {
    this.dialog
      .open(ConfirmDialogComponent, {
        data: { title: 'Log out', message: 'Are you sure you want to log out?', confirmText: 'Log out' }
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) {
          this.authService.logout();
        }
      });
  }
}
