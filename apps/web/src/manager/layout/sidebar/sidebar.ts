import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Drawer } from 'primeng/drawer';
import { Tooltip } from 'primeng/tooltip';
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
  label: string;
  items: NavItem[];
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-sidebar',
  imports: [RouterLink, RouterLinkActive, Drawer, Tooltip],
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
    const isAdmin = this.auth.isAdmin();

    const operationsItems: NavItem[] = [
      { id: 'home', route: '/manager', label: dict.home, icon: 'pi pi-home', exact: true },
    ];
    if (isAdmin) {
      operationsItems.push({
        id: 'storage',
        route: '/manager/storage',
        label: dict.storage,
        icon: 'pi pi-server',
        exact: false,
      });
    }
    operationsItems.push(
      {
        id: 'libraries',
        route: '/manager/libraries',
        label: dict.navLibraries,
        icon: 'pi pi-folder-open',
        exact: false,
      },
      {
        id: 'collections',
        route: '/manager/collections',
        label: dict.navCollections,
        icon: 'pi pi-th-large',
        exact: false,
      },
      {
        id: 'viewer',
        route: '/manager/viewer',
        label: dict.navContentViewer,
        icon: 'pi pi-play-circle',
        exact: false,
      },
    );

    const groups: NavGroup[] = [
      {
        id: 'operations',
        label: dict.navGroupOperations,
        items: operationsItems,
      },
    ];

    if (isAdmin) {
      groups.push({
        id: 'activity',
        label: dict.navGroupActivity,
        items: [
          {
            id: 'jobs',
            route: '/manager/jobs',
            label: dict.navJobs,
            icon: 'pi pi-list-check',
            exact: false,
          },
        ],
      });
    }

    groups.push({
      id: 'profile',
      label: dict.navGroupProfile,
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
          label: dict.navViewerProfiles,
          icon: 'pi pi-id-card',
          exact: false,
        },
      ],
    });

    if (isAdmin) {
      groups.push({
        id: 'administration',
        label: dict.navGroupAdministration,
        items: [
          {
            id: 'users',
            route: '/manager/users',
            label: dict.users,
            icon: 'pi pi-users',
            exact: false,
          },
          {
            id: 'masters',
            route: '/manager/masters',
            label: dict.navMasters,
            icon: 'pi pi-database',
            exact: false,
          },
          {
            id: 'system-health',
            route: '/manager/system-health',
            label: dict.navStackHealth,
            icon: 'pi pi-heart-fill',
            exact: false,
          },
        ],
      });
    }

    if (this.auth.canAccessDesignSystem()) {
      groups.push({
        id: 'design-system',
        label: dict.navGroupDesignSystem,
        items: [
          {
            id: 'design-system',
            route: '/manager/design-system',
            label: dict.navDesignSystem,
            icon: 'pi pi-palette',
            exact: false,
          },
          {
            id: 'theme-editor',
            route: '/manager/theme-editor',
            label: dict.navThemeEditor,
            icon: 'pi pi-sliders-h',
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
