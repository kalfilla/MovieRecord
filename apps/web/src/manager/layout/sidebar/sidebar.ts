import { Component, computed, inject, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { DrawerModule } from 'primeng/drawer';
import { TooltipModule } from 'primeng/tooltip';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { PreferencesService } from '../../core/preferences/preferences.service';

interface NavItem {
  id: string;
  route: string;
  label: string;
  icon: string;
  exact: boolean;
}

interface NavGroup {
  id: string;
  items: NavItem[];
}

@Component({
  selector: 'mr-sidebar',
  imports: [RouterLink, RouterLinkActive, DrawerModule, TooltipModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  protected readonly auth = inject(AuthService);
  protected readonly i18n = inject(I18nService);
  protected readonly preferences = inject(PreferencesService);

  readonly mobileOpen = input(false);
  readonly mobileOpenChange = output<boolean>();

  protected readonly t = this.i18n.t;
  protected readonly collapsed = this.preferences.sidebarCollapsed;

  protected readonly navGroups = computed<readonly NavGroup[]>(() => {
    const dict = this.t();
    const groups: NavGroup[] = [
      {
        id: 'general',
        items: [
          { id: 'home', route: '/manager', label: dict.home, icon: 'pi pi-home', exact: true },
          {
            id: 'viewer',
            route: '/manager/viewer',
            label: 'Viewer',
            icon: 'pi pi-play-circle',
            exact: false,
          },
          {
            id: 'collections',
            route: '/manager/collections',
            label: 'Collections',
            icon: 'pi pi-th-large',
            exact: false,
          },
        ],
      },
      {
        id: 'profile',
        items: [
          {
            id: 'profile',
            route: '/manager/profile',
            label: dict.profile,
            icon: 'pi pi-user',
            exact: false,
          },
          {
            id: 'viewer-profiles',
            route: '/manager/viewer-profiles',
            label: 'Viewer Profiles',
            icon: 'pi pi-id-card',
            exact: false,
          },
        ],
      },
    ];

    if (this.auth.isAdmin()) {
      groups.push({
        id: 'admin',
        items: [
          {
            id: 'storage',
            route: '/manager/storage',
            label: dict.storage,
            icon: 'pi pi-server',
            exact: false,
          },
          {
            id: 'jobs',
            route: '/manager/jobs',
            label: 'Jobs',
            icon: 'pi pi-list-check',
            exact: false,
          },
          {
            id: 'libraries',
            route: '/manager/libraries',
            label: 'Libraries',
            icon: 'pi pi-folder-open',
            exact: false,
          },
          {
            id: 'masters',
            route: '/manager/masters',
            label: 'Masters',
            icon: 'pi pi-database',
            exact: false,
          },
          {
            id: 'users',
            route: '/manager/users',
            label: dict.users,
            icon: 'pi pi-users',
            exact: false,
          },
          {
            id: 'system-health',
            route: '/manager/system-health',
            label: 'Stack Health',
            icon: 'pi pi-heart-fill',
            exact: false,
          },
        ],
      });
    }

    if (this.auth.canAccessDesignSystem()) {
      groups.push({
        id: 'dev',
        items: [
          {
            id: 'design-system',
            route: '/manager/design-system',
            label: 'Design System',
            icon: 'pi pi-palette',
            exact: false,
          },
        ],
      });
    }

    return groups;
  });

  protected toggleCollapse(): void {
    void this.preferences.update({ sidebarCollapsed: !this.collapsed() });
  }

  protected closeMobile(): void {
    this.mobileOpenChange.emit(false);
  }
}
