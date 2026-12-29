import { Component, DOCUMENT, inject, signal } from '@angular/core';
import { LucideMoon, LucideSun } from '@lucide/angular';

@Component({
  imports: [LucideMoon, LucideSun],
  selector: 'app-theme-toggle',
  templateUrl: './theme-toggle.html',
})
export class ThemeToggle {
  private readonly root = inject(DOCUMENT).documentElement;
  protected readonly theme = signal(this.root.dataset['theme'] === 'light' ? 'light' : 'dark');

  protected setTheme(theme: 'light' | 'dark') {
    this.root.dataset['theme'] = theme;
    this.theme.set(theme);
    try {
      localStorage.setItem('presupuestos.theme', theme);
    } catch {
      // El tema sigue activo aunque el navegador bloquee el almacenamiento.
    }
  }
}
