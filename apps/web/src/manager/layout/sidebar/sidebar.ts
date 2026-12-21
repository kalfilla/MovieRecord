import { Component, computed, inject, input, output } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { PreferencesService } from '../../core/preferences/preferences.service';
import { Icon, IconName } from '../../shared/icon/icon';

interface NavItem {
  id: string;
  route: string;
  label: string;
  icon: IconName;
  exact: boolean;
}

@Component({
  selector: 'mr-sidebar',
  imports: [RouterLink, RouterLinkActive, MatTooltipModule, Icon],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  protected readonly auth = inject(AuthService);
  protected readonly i18n = inject(I18nService);
  protected readonly preferences = inject(PreferencesService);

  readonly mobileOpen = input(false);
  readonly navigateItem = output<void>();

  protected readonly t = this.i18n.t;
  protected readonly collapsed = this.preferences.sidebarCollapsed;

  protected readonly navItems = computed<readonly NavItem[]>(() => {
    const dict = this.t();
    const items: NavItem[] = [
      { id: 'home', route: '/manager', label: dict.home, icon: 'home', exact: true },
      {
        id: 'profile',
        route: '/manager/profile',
        label: dict.profile,
        icon: 'profile',
        exact: false,
      },
    ];
    if (this.auth.me()?.admin) {
      items.push(
        { id: 'users', route: '/manager/users', label: dict.users, icon: 'users', exact: false },
        {
          id: 'storage',
          route: '/manager/storage',
          label: dict.storage,
          icon: 'storage',
          exact: false,
        },
      );
    }
    return items;
  });

  protected toggleCollapse(): void {
    void this.preferences.update({ sidebarCollapsed: !this.collapsed() });
  }
}
