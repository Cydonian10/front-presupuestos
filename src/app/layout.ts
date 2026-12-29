import { CdkTrapFocus } from '@angular/cdk/a11y';
import {
  Component,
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
import { LucideMenu, LucidePanelLeft, LucideX } from '@lucide/angular';

import { ThemeToggle } from './shared/components/theme-toggle/theme-toggle';

@Component({
  selector: 'app-layout',
  imports: [CdkTrapFocus, Sidebar, RouterOutlet, ThemeToggle, LucideMenu, LucidePanelLeft, LucideX],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout {
  private readonly injector = inject(Injector);
  private readonly router = inject(Router);
  protected readonly section = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.router.routerState.snapshot.root.firstChild?.firstChild?.title),
    ),
  );
  protected readonly expanded = signal(true);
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
}
