import { Profile } from '@auth/components/profile/profile';
import { UserProfile } from '@auth/interfaces/auth';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import {
  Component,
  computed,
  ElementRef,
  Injector,
  afterNextRender,
  afterRenderEffect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Sidebar } from '@layouts/admin-layout/sidebar/sidebar';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { LucideMenu, LucidePanelLeft, LucideX } from '@lucide/angular';

import { ThemeToggle } from '@shared/components/theme-toggle/theme-toggle';

@Component({
  selector: 'app-admin-layout',
  imports: [
    Profile,
    CdkTrapFocus,
    Sidebar,
    RouterOutlet,
    ThemeToggle,
    LucideMenu,
    LucidePanelLeft,
    LucideX,
  ],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css',
})
export class AdminLayout {
  protected readonly user = signal<UserProfile>(inject(ActivatedRoute).snapshot.data['profile']);
  protected readonly name = computed(() => {
    const user = this.user();
    return (
      [user.nombres, user.apellidoPaterno, user.apellidoMaterno].filter(Boolean).join(' ') ||
      user.email ||
      'Mi perfil'
    );
  });
  protected readonly initials = computed(() => {
    const [first, second] = this.name().trim().split(/\s+/);
    return (
      first.charAt(0) + (this.user().apellidoPaterno || second || '').charAt(0)
    ).toUpperCase();
  });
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
