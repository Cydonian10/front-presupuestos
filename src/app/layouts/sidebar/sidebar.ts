import { Component, input, output } from '@angular/core';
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
  readonly name = input.required<string>();
  readonly initials = input.required<string>();
  readonly profileClick = output<void>();
  readonly navigate = output<void>();
}
