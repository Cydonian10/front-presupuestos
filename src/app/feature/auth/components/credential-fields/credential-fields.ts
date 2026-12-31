import { Component, input, signal } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { Credentials } from '@auth/interfaces/auth';
import { LucideEye, LucideEyeOff, LucideLockKeyhole, LucideMail } from '@lucide/angular';

@Component({
  imports: [FormField, LucideEye, LucideEyeOff, LucideLockKeyhole, LucideMail],
  selector: 'app-credential-fields',
  templateUrl: './credential-fields.html',
  host: { class: 'grid gap-5' },
})
export class CredentialFields {
  readonly fields = input.required<Pick<FieldTree<Credentials>, 'email' | 'password'>>();
  readonly attempted = input.required<boolean>();
  readonly autocomplete = input.required<'current-password' | 'new-password'>();
  protected readonly visible = signal(false);
}
