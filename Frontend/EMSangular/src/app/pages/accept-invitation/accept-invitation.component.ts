import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { AuthService } from '../../core/auth.service';

// Opened from the invitation email: /accept-invitation?token=...
// The new employee sets a password and can then log in.
@Component({
  selector: 'app-accept-invitation',
  imports: [ReactiveFormsModule, RouterLink, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './accept-invitation.component.html'
})
export class AcceptInvitationComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);

  token = inject(ActivatedRoute).snapshot.queryParamMap.get('token');

  passwordForm = this.fb.group({
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required]
  });

  loading = false;
  done = false;
  errorMessage = '';

  onSubmit(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    const { password, confirmPassword } = this.passwordForm.value;
    if (password !== confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.authService.acceptInvitation(this.token!, password!).subscribe({
      next: () => (this.done = true),
      error: (error) => {
        this.errorMessage = error.error?.message || 'Something went wrong. Please try again.';
        this.loading = false;
      }
    });
  }
}
