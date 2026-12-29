import { CdkTrapFocus } from '@angular/cdk/a11y';
import {
  Component,
  DOCUMENT,
  ElementRef,
  Injector,
  afterNextRender,
  afterRenderEffect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Sidebar } from './shared/components/sidebar/sidebar';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { LucideMoon, LucideSun, LucideMenu, LucidePanelLeft, LucideX } from '@lucide/angular';

@Component({
  selector: 'app-root',
  imports: [
    CdkTrapFocus,
    Sidebar,
    RouterOutlet,
    LucideMoon,
    LucideSun,
    LucideMenu,
    LucidePanelLeft,
    LucideX,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly injector = inject(Injector);
  private readonly router = inject(Router);
  protected readonly section = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.router.routerState.snapshot.root.firstChild?.title),
    ),
  );
  protected readonly expanded = signal(true);
  private readonly root = inject(DOCUMENT).documentElement;
  protected readonly theme = signal(this.root.dataset['theme'] === 'light' ? 'light' : 'dark');

  protected readonly mobileOpen = signal(false);
  private readonly mobileToggle = viewChild.required<ElementRef<HTMLButtonElement>>('mobileToggle');
  private readonly closeButton = viewChild.required<ElementRef<HTMLButtonElement>>('closeButton');

  constructor() {
    afterRenderEffect(() => {
      if (this.mobileOpen()) {
        this.closeButton().nativeElement.focus();
      }
    });
  }

  protected closeMenu() {
    if (!this.mobileOpen()) return;
    this.mobileOpen.set(false);
    afterNextRender(() => this.mobileToggle().nativeElement.focus(), { injector: this.injector });
  }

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
