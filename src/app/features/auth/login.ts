import { Component, signal } from '@angular/core';
import { email, form, FormField, required } from '@angular/forms/signals';
import {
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
    FormField,
    ThemeToggle,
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
  
  protected readonly credentials = form(signal({ email: '', password: '' }), (fields) => {
    required(fields.email);
    email(fields.email);
    required(fields.password);
  });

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
