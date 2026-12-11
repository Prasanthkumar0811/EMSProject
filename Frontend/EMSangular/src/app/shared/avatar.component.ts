import { Component, Input } from '@angular/core';

import { environment } from '../../environments/environment';

// Shows the profile photo, or the person's initials when there is no photo.
// <app-avatar [name]="employee.name" [image]="employee.profileImage" [size]="40" />
@Component({
  selector: 'app-avatar',
  template: `
    @if (image && !imageFailed) {
      <img [src]="uploadsUrl + '/' + image" [alt]="name" [style.width.px]="size" [style.height.px]="size"
           (error)="imageFailed = true" />
    } @else {
      <span [style.width.px]="size" [style.height.px]="size" [style.font-size.px]="size * 0.4">
        {{ getInitials() }}
      </span>
    }
  `,
  styles: `
    :host { display: inline-flex; flex-shrink: 0; }
    img { border-radius: 50%; object-fit: cover; }
    span {
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: var(--app-primary);
      color: #fff;
      font-weight: 600;
    }
  `
})
export class AvatarComponent {
  @Input() name = '';
  @Input() image: string | null | undefined = null;
  @Input() size = 40;

  uploadsUrl = environment.uploadsUrl;
  imageFailed = false;

  getInitials(): string {
    return this.name
      .split(' ')
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join('');
  }
}
