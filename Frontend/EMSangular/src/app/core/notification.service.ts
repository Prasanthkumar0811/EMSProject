import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private snackBar = inject(MatSnackBar);

  success(message: string): void {
    this.snackBar.open(message, 'Close', { duration: 3000, panelClass: 'snackbar-success' });
  }

  // Accepts a message or an HTTP error (the backend sends { message: '...' })
  error(errorOrMessage: any): void {
    const message =
      typeof errorOrMessage === 'string'
        ? errorOrMessage
        : errorOrMessage?.error?.message || 'Something went wrong. Please try again.';

    this.snackBar.open(message, 'Close', { duration: 5000, panelClass: 'snackbar-error' });
  }
}
