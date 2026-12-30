import { RouterLink } from '@angular/router';
import { LoginFacade } from '../../facades/login.facade';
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
import { ThemeToggle } from '../../../core/components/theme-toggle/theme-toggle';

@Component({
  providers: [LoginFacade],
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

  protected readonly facade = inject(LoginFacade);
  protected readonly register = this.facade.register;
  protected readonly params = this.facade.params;
  private readonly model = signal({ nombres: '', email: '', password: '' });
  protected readonly credentials = form(this.model, (fields) => {
    if (this.register) required(fields.nombres);
    maxLength(fields.nombres, 100);
    required(fields.email);
    email(fields.email);
    required(fields.password);
  });

  protected submit() {
    this.attempted.set(true);
    if (this.credentials().invalid() || (this.register && !this.model().nombres.trim())) {
      this.facade.clearError();
      return;
    }
    return this.facade.submit(this.model());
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
