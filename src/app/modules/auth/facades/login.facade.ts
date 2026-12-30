import { meetsPasswordRequirements } from '../utils/password';
import { inject, Injectable, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Registration } from '../models/auth';
import { AuthApi } from '../services/auth-api';
import { AuthStore } from '../state/auth.store';
import { authMessage } from '../utils/auth-message';

@Injectable()
export class LoginFacade {
  private readonly route = inject(ActivatedRoute).snapshot;
  private readonly router = inject(Router);
  private readonly auth = inject(AuthStore);
  private readonly api = inject(AuthApi);
  private readonly pending = signal(false);
  private readonly message = signal('');

  readonly register = !!this.route.data['register'];
  readonly params = this.route.queryParams;
  readonly busy = this.pending.asReadonly();
  readonly error = this.message.asReadonly();

  clearError() {
    this.message.set('');
  }

  async submit({ nombres, email, password }: Registration) {
    if (this.busy()) return;
    this.clearError();
    this.pending.set(true);
    const returnUrl = this.params['returnUrl'];
    try {
      if (this.register) {
        if (!meetsPasswordRequirements(password)) {
          this.message.set('La contraseña debe cumplir todos los requisitos.');
          return;
        }
        await this.api.register({ nombres: nombres.trim(), email: email.trim(), password });
        await this.router.navigate(['/auth/login'], { queryParams: { created: 1, returnUrl } });
        return;
      }

      await this.auth.login({ email, password });
      const target = typeof returnUrl === 'string' && /^\/(?!\/)/.test(returnUrl) ? returnUrl : '/';
      await this.router.navigateByUrl(target, { replaceUrl: true });
    } catch (error) {
      this.message.set(authMessage(error));
    } finally {
      this.pending.set(false);
    }
  }
}
