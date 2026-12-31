import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthApi } from '@auth/services/auth-api';
import { authMessage } from '@auth/utils/auth-message';
import { meetsPasswordRequirements } from '@auth/utils/password';
import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, maxLength, required } from '@angular/forms/signals';
import { LucideUser, LucideArrowRight } from '@lucide/angular';
import { CredentialFields } from '@auth/components/credential-fields/credential-fields';
import { AuthLayout } from '@auth/layout/auth-layout/auth-layout';

@Component({
  imports: [RouterLink, FormField, AuthLayout, CredentialFields, LucideUser, LucideArrowRight],
  selector: 'app-register',
  templateUrl: './register.html',
})
export class Register {
  protected readonly attempted = signal(false);

  private readonly router = inject(Router);
  private readonly api = inject(AuthApi);
  protected readonly params = inject(ActivatedRoute).snapshot.queryParams;
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  private readonly model = signal({ nombres: '', email: '', password: '' });
  protected readonly credentials = form(this.model, (fields) => {
    required(fields.nombres);
    maxLength(fields.nombres, 100);
    required(fields.email);
    email(fields.email);
    required(fields.password);
  });

  protected async submit() {
    if (this.busy()) return;
    this.attempted.set(true);
    this.error.set('');
    const { nombres, email, password } = this.model();
    if (this.credentials().invalid() || !nombres.trim()) return;

    if (!meetsPasswordRequirements(password)) {
      this.error.set('La contraseña debe cumplir todos los requisitos.');
      return;
    }

    this.busy.set(true);
    const returnUrl = this.params['returnUrl'];
    try {
      await this.api.register({ nombres: nombres.trim(), email: email.trim(), password });
      await this.router.navigate(['/auth/login'], { queryParams: { created: 1, returnUrl } });
    } catch (error) {
      this.error.set(authMessage(error));
    } finally {
      this.busy.set(false);
    }
  }
}
