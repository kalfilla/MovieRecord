import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { Card } from 'primeng/card';
import { InputText } from 'primeng/inputtext';
import { Tabs, Tab, TabList, TabPanel, TabPanels } from 'primeng/tabs';
import { Tag } from 'primeng/tag';
import { I18nService } from '../../core/i18n/i18n.service';
import { BUILTIN_THEMES } from '../../core/models/manager.models';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import {
  CUSTOM_THEMES_STORAGE_KEY,
  isSafeCssTokenValue,
  isSafePreferenceValue,
} from '../../core/preferences/preferences.utils';
import { PreferencesService } from '../../core/preferences/preferences.service';
import { PageHeading } from '../../shared/page-heading/page-heading';

const CUSTOM_THEME_TOKEN_KEYS = [
  '--mr-bg',
  '--mr-surface',
  '--mr-surface-raised',
  '--mr-border',
  '--mr-text',
  '--mr-text-muted',
  '--mr-accent',
  '--mr-accent-secondary',
] as const;

interface CustomThemeRecord {
  id: string;
  name: string;
  tokens: {
    '--mr-bg': string;
    '--mr-surface': string;
    '--mr-surface-raised': string;
    '--mr-border': string;
    '--mr-text': string;
    '--mr-text-muted': string;
    '--mr-accent': string;
    '--mr-accent-secondary': string;
  };
}

function isValidCustomThemeRecord(entry: unknown): entry is CustomThemeRecord {
  if (typeof entry !== 'object' || entry === null) return false;
  const record = entry as Record<string, unknown>;
  if (!isSafePreferenceValue(record['id']) || typeof record['name'] !== 'string') return false;
  if (typeof record['tokens'] !== 'object' || record['tokens'] === null) return false;
  const tokens = record['tokens'] as Record<string, unknown>;
  return CUSTOM_THEME_TOKEN_KEYS.every((key) => {
    const val = tokens[key];
    return typeof val === 'string' && isSafeCssTokenValue(val);
  });
}

function loadCustomThemes(): CustomThemeRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_THEMES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isValidCustomThemeRecord) : [];
  } catch {
    return [];
  }
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-theme-editor',
  imports: [
    FormsModule,
    PageHeading,
    Card,
    Tag,
    InputText,
    ButtonDirective,
    Tabs,
    TabList,
    Tab,
    TabPanels,
    TabPanel,
  ],
  templateUrl: './theme-editor.html',
  styleUrl: './theme-editor.css',
})
export class ThemeEditor {
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);
  protected readonly preferences = inject(PreferencesService);

  protected readonly t = this.i18n.t;
  protected readonly builtinThemes = BUILTIN_THEMES;
  protected readonly customThemes = signal<CustomThemeRecord[]>(loadCustomThemes());

  protected readonly themeName = signal('Starfield Nebula');
  protected readonly themeBg = signal('#0b1018');
  protected readonly themeSurface = signal('#121a26');
  protected readonly themeSurfaceRaised = signal('#1a2535');
  protected readonly themeBorder = signal('#273549');
  protected readonly themeText = signal('#edf2f7');
  protected readonly themeTextMuted = signal('#94a3b8');
  protected readonly themeAccent = signal('#22d3ee');
  protected readonly themeAccentSecondary = signal('#f59e0b');
  protected readonly exportedText = signal('');

  protected readonly generatedSlug = computed(() => {
    const base = this.themeName()
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const slug = `custom-${base || 'theme'}`;
    return slug.slice(0, 64);
  });

  protected readonly tokenEntries = computed(() => [
    { key: '--mr-bg', value: this.themeBg() },
    { key: '--mr-surface', value: this.themeSurface() },
    { key: '--mr-surface-raised', value: this.themeSurfaceRaised() },
    { key: '--mr-border', value: this.themeBorder() },
    { key: '--mr-text', value: this.themeText() },
    { key: '--mr-text-muted', value: this.themeTextMuted() },
    { key: '--mr-accent', value: this.themeAccent() },
    { key: '--mr-accent-secondary', value: this.themeAccentSecondary() },
  ]);

  constructor() {
    effect(() => {
      const dict = this.i18n.t();
      this.breadcrumbs.setItems(
        [
          { key: 'home', label: dict.home },
          { key: 'theme-editor', label: dict.navThemeEditor, current: true },
        ],
        (key) => {
          if (key === 'home') void this.router.navigateByUrl('/manager');
        },
      );
    });
  }

  protected saveCustomTheme(): void {
    const id = this.generatedSlug();
    if (!isSafePreferenceValue(id)) return;

    const tokens = {
      '--mr-bg': this.themeBg().trim(),
      '--mr-surface': this.themeSurface().trim(),
      '--mr-surface-raised': this.themeSurfaceRaised().trim(),
      '--mr-border': this.themeBorder().trim(),
      '--mr-text': this.themeText().trim(),
      '--mr-text-muted': this.themeTextMuted().trim(),
      '--mr-accent': this.themeAccent().trim(),
      '--mr-accent-secondary': this.themeAccentSecondary().trim(),
    };

    if (!Object.values(tokens).every((val) => isSafeCssTokenValue(val))) return;

    const record: CustomThemeRecord = {
      id,
      name: this.themeName().trim() || id,
      tokens,
    };

    const next = [...this.customThemes().filter((t) => t.id !== id), record];
    this.customThemes.set(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(CUSTOM_THEMES_STORAGE_KEY, JSON.stringify(next));
    }
  }

  protected deleteCustomTheme(id: string): void {
    const next = this.customThemes().filter((t) => t.id !== id);
    this.customThemes.set(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(CUSTOM_THEMES_STORAGE_KEY, JSON.stringify(next));
    }
    if (this.preferences.theme() === id) {
      void this.preferences.update({ theme: 'dark' });
    }
  }

  protected loadIntoEditor(record: CustomThemeRecord): void {
    this.themeName.set(record.name);
    if (isSafeCssTokenValue(record.tokens['--mr-bg'])) {
      this.themeBg.set(record.tokens['--mr-bg'].trim());
    }
    if (isSafeCssTokenValue(record.tokens['--mr-surface'])) {
      this.themeSurface.set(record.tokens['--mr-surface'].trim());
    }
    if (isSafeCssTokenValue(record.tokens['--mr-surface-raised'])) {
      this.themeSurfaceRaised.set(record.tokens['--mr-surface-raised'].trim());
    }
    if (isSafeCssTokenValue(record.tokens['--mr-border'])) {
      this.themeBorder.set(record.tokens['--mr-border'].trim());
    }
    if (isSafeCssTokenValue(record.tokens['--mr-text'])) {
      this.themeText.set(record.tokens['--mr-text'].trim());
    }
    if (isSafeCssTokenValue(record.tokens['--mr-text-muted'])) {
      this.themeTextMuted.set(record.tokens['--mr-text-muted'].trim());
    }
    if (isSafeCssTokenValue(record.tokens['--mr-accent'])) {
      this.themeAccent.set(record.tokens['--mr-accent'].trim());
    }
    if (isSafeCssTokenValue(record.tokens['--mr-accent-secondary'])) {
      this.themeAccentSecondary.set(record.tokens['--mr-accent-secondary'].trim());
    }
  }

  protected exportCss(): void {
    const slug = this.generatedSlug();
    if (!isSafePreferenceValue(slug)) return;
    const lines = this.tokenEntries()
      .filter((e) => isSafeCssTokenValue(e.value))
      .map((e) => `  ${e.key}: ${e.value.trim()};`);
    this.exportedText.set(`:root[data-theme='${slug}'] {\n${lines.join('\n')}\n}`);
  }

  protected exportJson(): void {
    const tokens = Object.fromEntries(
      this.tokenEntries()
        .filter((e) => isSafeCssTokenValue(e.value))
        .map((e) => [e.key, e.value.trim()]),
    );
    this.exportedText.set(
      JSON.stringify({ id: this.generatedSlug(), name: this.themeName(), tokens }, null, 2),
    );
  }
}
