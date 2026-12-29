import { SessionStore } from '../../../core/session.store';
import { Component, inject, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideTrendingUp,
  LucideHouse,
  LucideWallet,
  LucideArrowLeftRight,
  LucideChartColumn,
  LucideTags,
  LucideSettings,
} from '@lucide/angular';

@Component({
  selector: 'app-sidebar',
  imports: [
    RouterLink,
    RouterLinkActive,
    LucideTrendingUp,
    LucideHouse,
    LucideWallet,
    LucideArrowLeftRight,
    LucideChartColumn,
    LucideTags,
    LucideSettings,
  ],
  templateUrl: './sidebar.html',
  host: { class: 'flex h-full flex-col overflow-y-auto bg-base-100' },
})
export class Sidebar {
  protected readonly session = inject(SessionStore);
  readonly profileClick = output<void>();
  readonly navigate = output<void>();
}
