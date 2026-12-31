import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthApi } from '@auth/services/auth-api';
import { AuthTokens } from '@auth/services/auth-tokens';
import { AuthError, authMessage } from '@auth/utils/auth-message';
import { Component, inject, signal } from '@angular/core';
import { email, form, required } from '@angular/forms/signals';
import { LucideArrowRight } from '@lucide/angular';
import { CredentialFields } from '@auth/components/credential-fields/credential-fields';
import { AuthLayout } from '@auth/layout/auth-layout/auth-layout';

@Component({
  imports: [RouterLink, AuthLayout, CredentialFields, LucideArrowRight],
  selector: 'app-login',
  templateUrl: './login.html',
})
export class Login {
  protected readonly attempted = signal(false);

  private readonly router = inject(Router);
  private readonly api = inject(AuthApi);
  private readonly tokens = inject(AuthTokens);
  protected readonly params = inject(ActivatedRoute).snapshot.queryParams;
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  private readonly model = signal({ email: '', password: '' });
  protected readonly credentials = form(this.model, (fields) => {
    required(fields.email);
    email(fields.email);
    required(fields.password);
  });

  protected async submit() {
    if (this.busy()) return;
    this.attempted.set(true);
    this.error.set('');
    const { email, password } = this.model();
    if (this.credentials().invalid()) return;

    this.busy.set(true);
    const returnUrl = this.params['returnUrl'];
    try {
      const id = this.tokens.sessionId();
      const tokens = await this.api.login({ email: email.trim(), password });
      if (id !== this.tokens.sessionId()) throw new AuthError('Sesión finalizada');
      this.tokens.replace(tokens);
      const target = typeof returnUrl === 'string' && /^\/(?!\/)/.test(returnUrl) ? returnUrl : '/';
      await this.router.navigateByUrl(target, { replaceUrl: true });
    } catch (error) {
      this.error.set(authMessage(error));
    } finally {
      this.busy.set(false);
    }
  }
}
