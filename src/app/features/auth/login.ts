import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthApi } from './services/auth.api';
import { SessionStore } from '../../core/session.store';
import { apiMessage } from '../../core/interfaces/api';
import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, maxLength, required } from '@angular/forms/signals';
import {
  LucideUser,
  LucideArrowRight,
  LucideEye,
  LucideEyeOff,
  LucideLockKeyhole,
  LucideMail,
  LucideTrendingUp,
  LucidePause,
  LucidePlay,
} from '@lucide/angular';
import { ThemeToggle } from '../../shared/components/theme-toggle/theme-toggle';

@Component({
  imports: [
    RouterLink,
    FormField,
    ThemeToggle,
    LucideUser,
    LucideArrowRight,
    LucideEye,
    LucideEyeOff,
    LucideLockKeyhole,
    LucideMail,
    LucideTrendingUp,
    LucidePause,
    LucidePlay,
  ],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  protected readonly paused = signal(false);
  protected readonly visible = signal(false);
  protected readonly attempted = signal(false);

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly session = inject(SessionStore);
  private readonly api = inject(AuthApi);
  protected readonly register = !!this.route.snapshot.data['register'];
  protected readonly params = this.route.snapshot.queryParams;
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  private readonly model = signal({ nombres: '', email: '', password: '' });
  protected readonly credentials = form(this.model, (fields) => {
    if (this.register) required(fields.nombres);
    maxLength(fields.nombres, 100);
    required(fields.email);
    email(fields.email);
    required(fields.password);
  });

  protected async submit() {
    if (this.busy()) return;
    this.attempted.set(true);
    this.error.set('');
    const { email, password, nombres } = this.model();
    if (this.credentials().invalid() || (this.register && !nombres.trim())) return;
    if (
      this.register &&
      !/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).{6,}$/.test(password)
    ) {
      this.error.set('La contraseña debe cumplir todos los requisitos.');
      return;
    }
    this.busy.set(true);
    try {
      if (this.register) {
        await firstValueFrom(
          this.api.register({ nombres: nombres.trim(), email: email.trim(), password }),
        );
        await this.router.navigate(['/auth/login'], {
          queryParams: { created: 1, returnUrl: this.params['returnUrl'] },
        });
      } else {
        await this.session.login({ email: email.trim(), password });
        const target = this.params['returnUrl'];
        await this.router.navigateByUrl(
          typeof target === 'string' && /^\/(?!\/)/.test(target) ? target : '/',
          { replaceUrl: true },
        );
      }
    } catch (error) {
      this.error.set(apiMessage(error));
    } finally {
      this.busy.set(false);
    }
  }

  protected readonly rain = [
    // Posición horizontal, tamaño, duración, avance inicial y ángulo.
    [4, 72, 19, 0.35, -28],
    [13, 34, 16, 0.76, 23],
    [22, 47, 14, 0.21, -15],
    [38, 88, 21, 0.27, 24],
    [46, 32, 18, 0.65, 30],
    [55, 44, 17, 0.12, -20],
    [65, 70, 22, 0.89, -24],
    [79, 32, 14, 0.19, 25],
    [94, 43, 18, 0.69, -22],
    [90, 82, 20, 0.31, 32],
    [36, 36, 15, 0.82, 15],
    [6, 29, 16, 0.56, -30],
    [19, 78, 23, 0.94, 19],
    [52, 27, 19, 0.48, -25],
    [85, 41, 16, 0.92, 12],
  ];
}
