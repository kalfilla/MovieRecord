import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { Message } from 'primeng/message';
import { Select } from 'primeng/select';
import { Table } from 'primeng/table';
import { Tabs, TabList, Tab, TabPanels, TabPanel } from 'primeng/tabs';
import { Tag } from 'primeng/tag';
import { parseApiError } from '../../core/api/api-error';
import {
  AgentPackageOptionDto,
  DiscoveryAgentDto,
  ManagerApiService,
  PairingTokenResponse,
  StorageUnitDto,
} from '../../core/api/manager-api.service';
import { AgentPackageOs, detectBrowserAgentOs } from './agent-os';
import { I18nService } from '../../core/i18n/i18n.service';
import {
  StorageEntry,
  StorageReason,
  StorageRoot,
  isStorageReason,
} from '../../core/models/manager.models';
import { BreadcrumbItem, BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { NotificationService } from '../../core/navigation/notification.service';
import { PageHeading } from '../../shared/page-heading/page-heading';
import {
  storageDeepLinkUrl,
  storageQueryParams,
  toAbsoluteUrl,
} from '../../shared/routing/deep-link';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-storage',
  imports: [
    FormsModule,
    PageHeading,
    Tabs,
    TabList,
    Tab,
    TabPanels,
    TabPanel,
    Select,
    InputText,
    ButtonDirective,
    Dialog,
    Message,
    Table,
    Tag,
  ],
  templateUrl: './storage.html',
  styleUrl: './storage.css',
})
export class Storage {
  private readonly api = inject(ManagerApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly notifications = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  private storageGeneration = 0;
  private copiedTimer: number | null = null;
  private pairingCodeCopiedTimer: number | null = null;
  private installerCmdCopiedTimer: number | null = null;

  protected readonly localAgentSpaUrl = 'http://127.0.0.1:4820';

  protected readonly available = signal(true);
  protected readonly reason = signal<StorageReason | null>(null);
  protected readonly roots = signal<StorageRoot[]>([]);
  protected readonly loaded = signal(false);
  protected readonly selectedRootId = signal<string | null>(null);
  protected readonly storagePath = signal('');
  protected readonly entries = signal<StorageEntry[]>([]);
  protected readonly units = signal<StorageUnitDto[]>([]);
  protected readonly agents = signal<DiscoveryAgentDto[]>([]);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly pageCopied = signal(false);
  protected readonly explorerSearch = signal('');

  protected readonly registerDialogOpen = signal(false);
  protected readonly agentName = signal('');
  protected readonly serverUrl = signal('');
  protected readonly detectedOs = signal<AgentPackageOs>(detectBrowserAgentOs());
  protected readonly selectedOs = signal<AgentPackageOs>(detectBrowserAgentOs());
  protected readonly packageOptions = signal<AgentPackageOptionDto[]>([]);
  protected readonly packageBaseJarAvailable = signal(true);
  protected readonly packageBusy = signal(false);
  protected readonly pairingBusy = signal(false);
  protected readonly pairingError = signal('');
  protected readonly pairingResult = signal<PairingTokenResponse | null>(null);
  protected readonly pairingCodeCopied = signal(false);
  protected readonly installerCmdCopied = signal(false);
  protected readonly revokingId = signal<string | null>(null);

  protected readonly osDropdownOptions = computed(() => {
    const detected = this.detectedOs();
    const rec = this.t().storageRecommendedSuffix;
    const raw = this.packageOptions();
    const fallback: AgentPackageOptionDto[] = [
      {
        id: 'windows',
        label: 'Windows EXE (.exe / jpackage)',
        mode: 'portable-bundle',
        nativeJpackage: false,
        available: true,
      },
      {
        id: 'windows-msi',
        label: 'Windows MSI (.msi / jpackage)',
        mode: 'portable-bundle',
        nativeJpackage: false,
        available: true,
      },
      {
        id: 'linux-deb',
        label: 'Linux Debian/Ubuntu (.deb via jpackage)',
        mode: 'jpackage-native',
        nativeJpackage: false,
        available: true,
      },
      {
        id: 'linux-app-image',
        label: 'Linux App Image (.zip via jpackage)',
        mode: 'jpackage-native',
        nativeJpackage: false,
        available: true,
      },
      {
        id: 'macos',
        label: 'macOS (.zip / jpackage)',
        mode: 'portable-bundle',
        nativeJpackage: false,
        available: true,
      },
      {
        id: 'portable-jar',
        label: 'Universal Portable JAR (.jar)',
        mode: 'portable-jar',
        nativeJpackage: false,
        available: true,
      },
    ];
    const items = raw.length > 0 ? raw : fallback;
    return items.map((opt) => ({
      ...opt,
      displayLabel: opt.id === detected ? `${opt.label} — ${rec}` : opt.label,
    }));
  });

  protected readonly selectedOsOption = computed(
    () => this.osDropdownOptions().find((o) => o.id === this.selectedOs()) ?? null,
  );

  protected readonly selectedOsHint = computed(() => {
    const opt = this.selectedOsOption();
    const dict = this.t();
    if (!opt) return dict.storagePackageEditableNote;
    if (opt.mode === 'jpackage-native') {
      return `${dict.storagePackageModeNative} ${dict.storagePackageEditableNote}`;
    }
    if (opt.mode === 'portable-bundle') {
      return `${dict.storagePackageModeBundle} ${dict.storagePackageEditableNote}`;
    }
    return `${dict.storagePackageModeJar} ${dict.storagePackageEditableNote}`;
  });

  protected readonly filteredEntries = computed(() => {
    const query = this.explorerSearch().trim().toLowerCase();
    if (!query) return this.entries();
    return this.entries().filter(
      (e) => e.name.toLowerCase().includes(query) || e.path.toLowerCase().includes(query),
    );
  });

  protected readonly onlineUnitsCount = computed(
    () =>
      this.units().filter((u) => {
        const s = u.status.toUpperCase();
        return s === 'ONLINE' || s === 'UP' || s === 'ACTIVE';
      }).length,
  );
  protected readonly readOnlyUnitsCount = computed(
    () => this.units().filter((u) => u.accessMode === 'RO').length,
  );

  protected readonly selectedRoot = computed(
    () => this.roots().find((r) => r.id === this.selectedRootId()) ?? null,
  );

  protected readonly reasonText = computed(() => {
    const r = this.reason();
    return r ? this.t().storageReasons[r] : this.t().unavailable;
  });

  protected readonly parentPath = computed<string | null>(() => {
    const path = this.storagePath();
    if (!path) return null;
    const idx = path.lastIndexOf('/');
    return idx === -1 ? '' : path.slice(0, idx);
  });

  protected readonly pageShareUrl = computed(() => {
    const rootId = this.selectedRootId();
    return rootId ? storageDeepLinkUrl(rootId, this.storagePath()) : '/manager/storage';
  });

  constructor() {
    effect(() => {
      const dict = this.t();
      const root = this.selectedRoot();
      const path = this.storagePath();
      const items: BreadcrumbItem[] = [{ key: 'home', label: dict.home }];

      if (!root) {
        items.push({ key: 'storage', label: dict.storage, current: true });
      } else {
        items.push({ key: 'storage', label: dict.storage });
        if (!path) {
          items.push({ key: `root:${root.id}`, label: root.label, current: true });
        } else {
          items.push({ key: `root:${root.id}`, label: root.label });
          const parts = path.split('/').filter(Boolean);
          let acc = '';
          for (let i = 0; i < parts.length; i += 1) {
            acc = acc ? `${acc}/${parts[i]}` : parts[i];
            items.push({ key: `path:${acc}`, label: parts[i], current: i === parts.length - 1 });
          }
        }
      }
      this.breadcrumbs.setItems(items, (key) => this.onBreadcrumbSelect(key));
    });

    this.destroyRef.onDestroy(() => {
      if (this.copiedTimer !== null) window.clearTimeout(this.copiedTimer);
      if (this.pairingCodeCopiedTimer !== null) window.clearTimeout(this.pairingCodeCopiedTimer);
      if (this.installerCmdCopiedTimer !== null) window.clearTimeout(this.installerCmdCopiedTimer);
    });

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      void this.syncStorage(params.get('root'), params.get('path') ?? '');
    });
    void this.loadUnitsAndAgents();
  }

  protected async refresh(): Promise<void> {
    this.loaded.set(false);
    await Promise.all([
      this.syncStorage(this.selectedRootId(), this.storagePath()),
      this.loadUnitsAndAgents(),
    ]);
  }

  protected async loadUnitsAndAgents(): Promise<void> {
    try {
      const [units, agents] = await Promise.all([this.api.getStorageUnits(), this.api.getAgents()]);
      this.units.set(units);
      this.agents.set(agents);
    } catch {
      // Keep Explorer usable even if admin units/agents call fails.
    }
  }

  protected async planSafeMove(): Promise<void> {
    const ro = this.units().find((u) => u.accessMode === 'RO');
    const rw = this.units().find((u) => u.accessMode === 'RW');
    if (!ro || !rw) return;
    try {
      const res = await this.api.planStorageMove({
        sourceUnitId: ro.id,
        targetUnitId: rw.id,
        sourcePath: '/archive/sample.mkv',
        targetPath: '/incoming/sample.mkv',
      });
      this.notifications.showNotice(this.t().storageMovePlanned.replace('{mode}', res.mode));
    } catch (err) {
      const parsed = parseApiError(err);
      this.notifications.setError(parsed.detail || this.t().error);
    }
  }

  protected async sendHeartbeat(agent: DiscoveryAgentDto): Promise<void> {
    try {
      await this.api.sendAgentHeartbeat(agent.id);
      this.notifications.showNotice(this.t().storageHeartbeatOk.replace('{name}', agent.name));
      await this.loadUnitsAndAgents();
    } catch {
      this.notifications.setError(this.t().error);
    }
  }

  protected openRegisterDialog(): void {
    const detected = detectBrowserAgentOs();
    this.detectedOs.set(detected);
    this.selectedOs.set(detected);
    this.agentName.set('');
    this.serverUrl.set(typeof window !== 'undefined' ? window.location.origin : '');
    this.pairingError.set('');
    this.pairingResult.set(null);
    this.pairingCodeCopied.set(false);
    this.installerCmdCopied.set(false);
    this.registerDialogOpen.set(true);
    void this.loadPackageOptions(detected);
  }

  private async loadPackageOptions(detected: AgentPackageOs): Promise<void> {
    try {
      const res = await this.api.getAgentPackageOptions();
      this.packageOptions.set(res.targets);
      this.packageBaseJarAvailable.set(res.baseJarAvailable);
      const preferred = res.targets.find((t) => t.id === detected && t.available);
      const fallback = res.targets.find((t) => t.available);
      if (preferred) {
        this.selectedOs.set(preferred.id as AgentPackageOs);
      } else if (fallback) {
        this.selectedOs.set(fallback.id as AgentPackageOs);
      }
    } catch {
      // Keep client-side fallback options usable if metadata endpoint is unreachable.
    }
  }

  protected async downloadAgentPackage(): Promise<void> {
    const name = (this.pairingResult()?.agentName || this.agentName()).trim();
    const url = (this.pairingResult()?.serverUrl || this.serverUrl()).trim();
    const os = this.selectedOs();
    if (!name || !url || !os) return;
    this.packageBusy.set(true);
    this.pairingError.set('');
    try {
      const pkg = await this.api.downloadAgentPackage({
        os,
        agentName: name,
        serverUrl: url,
      });
      const blobUrl = URL.createObjectURL(pkg.blob);
      try {
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = pkg.filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
      } finally {
        URL.revokeObjectURL(blobUrl);
      }
      this.notifications.showNotice(
        this.t().storagePackageDownloaded.replace('{filename}', pkg.filename),
      );
    } catch (err) {
      const parsed = parseApiError(err);
      this.pairingError.set(parsed.detail || this.t().error);
    } finally {
      this.packageBusy.set(false);
    }
  }

  protected onRegisterDialogVisibleChange(visible: boolean): void {
    this.registerDialogOpen.set(visible);
    if (!visible) {
      this.clearPairingState();
    }
  }

  protected resetRegisterForm(): void {
    this.agentName.set('');
    this.serverUrl.set(typeof window !== 'undefined' ? window.location.origin : '');
    this.clearPairingState();
  }

  protected async generatePairingToken(): Promise<void> {
    const name = this.agentName().trim();
    const url = this.serverUrl().trim();
    if (!name || !url) return;
    this.pairingBusy.set(true);
    this.pairingError.set('');
    try {
      const result = await this.api.createAgentPairingToken({
        agentName: name,
        serverUrl: url,
      });
      this.pairingResult.set(result);
    } catch (err) {
      const parsed = parseApiError(err);
      this.pairingError.set(parsed.detail || this.t().error);
    } finally {
      this.pairingBusy.set(false);
    }
  }

  protected async copyPairingCode(): Promise<void> {
    const result = this.pairingResult();
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.pairingCode);
      this.pairingCodeCopied.set(true);
      if (this.pairingCodeCopiedTimer !== null) {
        window.clearTimeout(this.pairingCodeCopiedTimer);
      }
      this.pairingCodeCopiedTimer = window.setTimeout(
        () => this.pairingCodeCopied.set(false),
        2000,
      );
    } catch {
      this.pairingError.set(this.t().error);
    }
  }

  protected async copyInstallerCommand(): Promise<void> {
    const result = this.pairingResult();
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.windowsInstallerCommand);
      this.installerCmdCopied.set(true);
      if (this.installerCmdCopiedTimer !== null) {
        window.clearTimeout(this.installerCmdCopiedTimer);
      }
      this.installerCmdCopiedTimer = window.setTimeout(
        () => this.installerCmdCopied.set(false),
        2000,
      );
    } catch {
      this.pairingError.set(this.t().error);
    }
  }

  protected downloadAgentIni(): void {
    const result = this.pairingResult();
    if (!result) return;
    const content =
      result.iniTemplate ||
      `[agent]\nserver_url = ${result.serverUrl}\nname = ${result.agentName}\npairing_code = ${result.pairingCode}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    try {
      const link = document.createElement('a');
      link.href = url;
      link.download = 'movierecord-agent.ini';
      document.body.appendChild(link);
      link.click();
      link.remove();
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  protected async revokeAgent(agent: DiscoveryAgentDto): Promise<void> {
    this.revokingId.set(agent.id);
    try {
      await this.api.revokeAgent(agent.id);
      this.notifications.showNotice(this.t().storageAgentRevoked.replace('{name}', agent.name));
      await this.loadUnitsAndAgents();
    } catch (err) {
      const parsed = parseApiError(err);
      this.notifications.setError(parsed.detail || this.t().error);
    } finally {
      this.revokingId.set(null);
    }
  }

  private clearPairingState(): void {
    this.pairingError.set('');
    this.pairingResult.set(null);
    this.pairingCodeCopied.set(false);
    this.installerCmdCopied.set(false);
  }

  protected async selectRoot(rootId: string | null): Promise<void> {
    await this.router.navigate(['/manager/storage'], {
      queryParams: rootId ? storageQueryParams(rootId, '') : {},
    });
  }

  protected async openEntry(entry: StorageEntry): Promise<void> {
    if (entry.type !== 'directory') return;
    const rootId = this.selectedRootId();
    if (!rootId) return;
    await this.router.navigate(['/manager/storage'], {
      queryParams: storageQueryParams(rootId, entry.path),
    });
  }

  protected async goUp(): Promise<void> {
    const rootId = this.selectedRootId();
    const parent = this.parentPath();
    if (!rootId || parent === null) return;
    await this.router.navigate(['/manager/storage'], {
      queryParams: storageQueryParams(rootId, parent),
    });
  }

  protected async copyPageLink(): Promise<void> {
    try {
      await navigator.clipboard.writeText(toAbsoluteUrl(this.pageShareUrl()));
      this.pageCopied.set(true);
      if (this.copiedTimer !== null) window.clearTimeout(this.copiedTimer);
      this.copiedTimer = window.setTimeout(() => this.pageCopied.set(false), 2000);
    } catch {
      this.error.set(this.t().error);
    }
  }

  private onBreadcrumbSelect(key: string): void {
    if (key === 'home') {
      void this.router.navigateByUrl('/manager');
    } else if (key === 'storage') {
      void this.selectRoot(null);
    } else if (key.startsWith('root:')) {
      void this.selectRoot(key.slice(5));
    } else if (key.startsWith('path:') && this.selectedRootId()) {
      void this.router.navigate(['/manager/storage'], {
        queryParams: storageQueryParams(this.selectedRootId()!, key.slice(5)),
      });
    }
  }

  private async syncStorage(rootId: string | null, path: string): Promise<void> {
    const generation = ++this.storageGeneration;
    this.busy.set(true);
    this.error.set('');
    try {
      if (!this.loaded()) {
        const res = await this.api.getStorageRoots();
        if (generation !== this.storageGeneration) return;
        this.available.set(res.available);
        this.reason.set(isStorageReason(res.reason) ? res.reason : null);
        this.roots.set(res.roots);
        this.loaded.set(true);
      }

      if (!this.available()) {
        this.entries.set([]);
        return;
      }

      this.selectedRootId.set(rootId);
      this.storagePath.set(path);

      if (!rootId) {
        this.entries.set([]);
        return;
      }

      const data = await this.api.getStorageEntries(rootId, path);
      if (generation !== this.storageGeneration) return;
      this.entries.set(data.entries);
    } catch (err) {
      if (generation !== this.storageGeneration) return;
      const parsed = parseApiError(err);
      this.error.set(parsed.detail || this.t().error);
      this.entries.set([]);
    } finally {
      if (generation === this.storageGeneration) {
        this.busy.set(false);
      }
    }
  }
}
