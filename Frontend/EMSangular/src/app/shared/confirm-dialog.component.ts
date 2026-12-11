import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';

// "Are you sure?" dialog. Closes with true when the user confirms.
//
// this.dialog.open(ConfirmDialogComponent, { data: { title: 'Delete', message: 'Are you sure?' } })
//   .afterClosed()
//   .subscribe((confirmed) => { if (confirmed) { ... } });
@Component({
  selector: 'app-confirm-dialog',
  imports: [MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>{{ data.message }}</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-stroked-button [mat-dialog-close]="false">Cancel</button>
      <button mat-flat-button [mat-dialog-close]="true">{{ data.confirmText || 'Confirm' }}</button>
    </mat-dialog-actions>
  `
})
export class ConfirmDialogComponent {
  data: { title: string; message: string; confirmText?: string } = inject(MAT_DIALOG_DATA);
}
