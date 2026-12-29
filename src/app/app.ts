import { Component, DOCUMENT, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LucideMoon, LucideSun } from '@lucide/angular';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, LucideMoon, LucideSun],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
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
