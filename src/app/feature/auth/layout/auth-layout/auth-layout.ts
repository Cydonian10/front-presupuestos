import { Component, signal } from '@angular/core';
import { LucidePause, LucidePlay, LucideTrendingUp } from '@lucide/angular';
import { ThemeToggle } from '@shared/components/theme-toggle/theme-toggle';

@Component({
  imports: [ThemeToggle, LucideTrendingUp, LucidePause, LucidePlay],
  selector: 'app-auth-layout',
  styleUrl: './auth-layout.css',
  templateUrl: './auth-layout.html',
})
export class AuthLayout {
  protected readonly paused = signal(false);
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
