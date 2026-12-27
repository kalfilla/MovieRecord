import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Message } from 'primeng/message';
import { ProgressBar } from 'primeng/progressbar';
import { Select } from 'primeng/select';
import { Tabs, TabList, Tab, TabPanels, TabPanel } from 'primeng/tabs';
import { Tag } from 'primeng/tag';
import { ToggleSwitch } from 'primeng/toggleswitch';
import {
  BUILTIN_DENSITIES,
  BUILTIN_THEMES,
  DensityPreference,
  ThemePreference,
} from '../../core/models/manager.models';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { PreferencesService } from '../../core/preferences/preferences.service';
import { BrandLogo } from '../../shared/brand-logo/brand-logo';
import { PageHeading } from '../../shared/page-heading/page-heading';

interface UpstreamDocLink {
  name: string;
  description: string;
  url: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-design-system',
  imports: [
    FormsModule,
    Tabs,
    TabList,
    Tab,
    TabPanels,
    TabPanel,
    ButtonDirective,
    InputText,
    Select,
    ToggleSwitch,
    Tag,
    Message,
    ProgressBar,
    BrandLogo,
    PageHeading,
  ],
  templateUrl: './design-system.html',
  styleUrl: './design-system.css',
})
export class DesignSystem {
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);

  protected readonly t = this.i18n.t;
  protected readonly preferences = inject(PreferencesService);
  protected readonly themes = BUILTIN_THEMES;
  protected readonly densities = BUILTIN_DENSITIES;

  protected readonly sampleInput = signal('One Piece');
  protected readonly sampleSelect = signal('dark');
  protected readonly sampleToggle = signal(true);

  protected readonly swatches = [
    { name: 'Surface Sunken', token: '--mr-surface-sunken' },
    { name: 'Background', token: '--mr-bg' },
    { name: 'Surface', token: '--mr-surface' },
    { name: 'Surface Raised', token: '--mr-surface-raised' },
    { name: 'Accent', token: '--mr-accent' },
    { name: 'Secondary', token: '--mr-accent-secondary' },
    { name: 'Info', token: '--mr-info' },
    { name: 'Warning', token: '--mr-warn' },
    { name: 'Error', token: '--mr-error' },
    { name: 'Success', token: '--mr-success' },
  ];

  protected readonly upstreamDocs: readonly UpstreamDocLink[] = [
    {
      name: 'Button',
      description: 'Actions, icons, severities, and outlined variants.',
      url: 'https://primeng.org/button',
    },
    {
      name: 'Table',
      description: 'DataGrid, sorting, pagination, and templates.',
      url: 'https://primeng.org/table',
    },
    {
      name: 'TreeTable',
      description: 'Hierarchical storage & catalog exploration.',
      url: 'https://primeng.org/treetable',
    },
    {
      name: 'Select',
      description: 'Single-value dropdowns and filtering.',
      url: 'https://primeng.org/select',
    },
    {
      name: 'MultiSelect',
      description: 'Multi-value filter chips and checkboxes.',
      url: 'https://primeng.org/multiselect',
    },
    { name: 'Tabs', description: 'Tabbed navigation panels.', url: 'https://primeng.org/tabs' },
    {
      name: 'Dialog',
      description: 'Modals for metadata and confirmations.',
      url: 'https://primeng.org/dialog',
    },
    {
      name: 'Popover',
      description: 'Floating panels anchored to triggers.',
      url: 'https://primeng.org/popover',
    },
    {
      name: 'ToggleSwitch',
      description: 'Binary settings and flags.',
      url: 'https://primeng.org/toggleswitch',
    },
    {
      name: 'Tag',
      description: 'Status pills and semantic labels.',
      url: 'https://primeng.org/tag',
    },
    {
      name: 'Message',
      description: 'Inline feedback and alerts.',
      url: 'https://primeng.org/message',
    },
    {
      name: 'ProgressBar',
      description: 'Job and scan progress meters.',
      url: 'https://primeng.org/progressbar',
    },
  ];

  protected readonly selectOptions = BUILTIN_THEMES.map((value) => ({
    value,
    label: this.formatLabel(value),
  }));

  constructor() {
    effect(() => {
      const dict = this.i18n.t();
      this.breadcrumbs.setItems(
        [
          { key: 'home', label: dict.home },
          { key: 'design-system', label: dict.navDesignSystem, current: true },
        ],
        (key) => {
          if (key === 'home') {
            void this.router.navigateByUrl('/manager');
          }
        },
      );
    });
  }

  protected formatLabel(value: string): string {
    return value
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }

  protected applyTheme(theme: ThemePreference): void {
    void this.preferences.update({ theme });
  }

  protected applyDensity(density: DensityPreference): void {
    void this.preferences.update({ density });
  }
}
