import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { ButtonDirective } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Table } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { Tooltip } from 'primeng/tooltip';
import { parseApiError } from '../../core/api/api-error';
import { ManagerApiService } from '../../core/api/manager-api.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { USERNAME_PATTERN, UserRecord, UsersPage } from '../../core/models/manager.models';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { NotificationService } from '../../core/navigation/notification.service';
import { PageHeading } from '../../shared/page-heading/page-heading';
import { toAbsoluteUrl, userDeepLinkUrl, userQueryParams } from '../../shared/routing/deep-link';
import { UserDialog, UserDialogMode, UserSavePayload } from './user-dialog/user-dialog';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-users',
  imports: [FormsModule, InputText, PageHeading, Table, Tag, ButtonDirective, Tooltip, UserDialog],
  templateUrl: './users.html',
  styleUrl: './users.css',
})
export class Users {
  private readonly api = inject(ManagerApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly notifications = inject(NotificationService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  private usersGeneration = 0;
  private personGeneration = 0;
  private copiedTimer: number | null = null;

  protected readonly usersPage = signal<UsersPage | null>(null);
  protected readonly usersLoading = signal(false);
  protected readonly usersPageIndex = signal(0);
  protected readonly activeUser = signal<UserRecord | null>(null);
  protected readonly dialogMode = signal<UserDialogMode | null>(null);
  protected readonly formError = signal('');
  protected readonly busy = signal(false);
  protected readonly pageCopied = signal(false);
  protected readonly searchQuery = signal('');
  protected readonly statusFilter = signal<'all' | 'active' | 'inactive'>('all');

  protected readonly filteredUsers = computed(() => {
    const rows = this.usersPage()?.content ?? [];
    const status = this.statusFilter();
    const query = this.searchQuery().trim().toLowerCase();
    return rows.filter((user) => {
      if (status === 'active' && !user.enabled) return false;
      if (status === 'inactive' && user.enabled) return false;
      if (!query) return true;
      return (
        user.username.toLowerCase().includes(query) ||
        user.name.toLowerCase().includes(query)
      );
    });
  });

  protected readonly pageShareUrl = computed(() => {
    const mode = this.dialogMode();
    const person = this.activeUser();
    if ((mode === 'view' || mode === 'edit') && person) {
      return userDeepLinkUrl(person.id, mode);
    }
    return '/manager/users';
  });

  constructor() {
    effect(() => {
      const dict = this.t();
      this.breadcrumbs.setItems(
        [
          { key: 'home', label: dict.home },
          { key: 'users', label: dict.users, current: true },
        ],
        (key) => {
          if (key === 'home') void this.router.navigateByUrl('/manager');
        },
      );
    });

    this.destroyRef.onDestroy(() => {
      if (this.copiedTimer !== null) window.clearTimeout(this.copiedTimer);
    });

    void this.loadUsers(0);
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      void this.syncUserDialog(params.get('registro'), params.get('modo'));
    });
  }

  protected async loadUsers(index = 0): Promise<void> {
    const generation = ++this.usersGeneration;
    this.usersLoading.set(true);
    try {
      const data = await this.api.getUsers(index, 20);
      if (generation !== this.usersGeneration) return;
      this.usersPage.set(data);
      this.usersPageIndex.set(data.page.number);
    } catch {
      if (generation === this.usersGeneration) {
        this.notifications.setError(this.t().error);
      }
    } finally {
      if (generation === this.usersGeneration) {
        this.usersLoading.set(false);
      }
    }
  }

  protected async openUserDialog(user: UserRecord, mode: 'view' | 'edit'): Promise<void> {
    this.formError.set('');
    await this.router.navigate(['/manager/users'], {
      queryParams: userQueryParams(user.id, mode),
    });
  }

  protected openCreateUser(): void {
    this.formError.set('');
    this.activeUser.set(null);
    this.dialogMode.set('create');
  }

  protected async switchToEdit(): Promise<void> {
    const user = this.activeUser();
    if (!user) return;
    await this.openUserDialog(user, 'edit');
  }

  protected async closeDialog(): Promise<void> {
    this.dialogMode.set(null);
    this.activeUser.set(null);
    this.formError.set('');
    await this.router.navigate(['/manager/users'], { queryParams: {} });
  }

  protected async saveUser(payload: UserSavePayload): Promise<void> {
    this.formError.set('');
    const mode = this.dialogMode();
    if (mode === 'create' && !USERNAME_PATTERN.test(payload.username)) {
      this.formError.set(this.t().invalidUsername);
      return;
    }
    if (!payload.name) {
      this.formError.set(this.t().requiredName);
      return;
    }
    try {
      this.busy.set(true);
      if (mode === 'create') {
        await this.api.createUser({
          username: payload.username,
          name: payload.name,
          password: crypto.randomUUID(),
        });
      } else if (mode === 'edit' && this.activeUser()) {
        await this.api.updateUser(this.activeUser()!.id, {
          name: payload.name,
          enabled: this.activeUser()!.enabled,
        });
      }
      this.notifications.showNotice(this.t().saved);
      await this.closeDialog();
      await this.loadUsers(this.usersPageIndex());
    } catch (err) {
      const parsed = parseApiError(err);
      this.formError.set(parsed.detail || this.t().error);
    } finally {
      this.busy.set(false);
    }
  }

  protected confirmToggleEnabled(user: UserRecord): void {
    const next = !user.enabled;
    this.confirmation.confirm({
      header: next ? this.t().activate : this.t().deactivate,
      message: `${user.name} (${user.username})`,
      accept: () => {
        void this.setUserEnabled(user, next);
      },
    });
  }

  protected async copyPageLink(): Promise<void> {
    try {
      await navigator.clipboard.writeText(toAbsoluteUrl(this.pageShareUrl()));
      this.pageCopied.set(true);
      if (this.copiedTimer !== null) window.clearTimeout(this.copiedTimer);
      this.copiedTimer = window.setTimeout(() => this.pageCopied.set(false), 2000);
    } catch {
      this.notifications.setError(this.t().error);
    }
  }

  private async setUserEnabled(user: UserRecord, enabled: boolean): Promise<void> {
    try {
      this.busy.set(true);
      await this.api.updateUser(user.id, { name: user.name, enabled });
      this.notifications.showNotice(this.t().saved);
      if (this.activeUser()?.id === user.id) {
        this.activeUser.set({ ...user, enabled });
      }
      await this.loadUsers(this.usersPageIndex());
    } catch {
      this.notifications.setError(this.t().error);
    } finally {
      this.busy.set(false);
    }
  }

  private async syncUserDialog(id: string | null, rawMode: string | null): Promise<void> {
    if (!id) {
      if (this.dialogMode() !== 'create') {
        this.dialogMode.set(null);
        this.activeUser.set(null);
      }
      return;
    }
    const mode: UserDialogMode = rawMode === 'edit' ? 'edit' : 'view';
    const generation = ++this.personGeneration;
    try {
      const person = await this.api.getUser(id);
      if (generation !== this.personGeneration) return;
      this.activeUser.set(person);
      this.dialogMode.set(mode);
    } catch {
      if (generation === this.personGeneration) {
        this.notifications.setError(this.t().error);
      }
    }
  }
}
