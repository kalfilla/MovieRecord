import { DestroyRef, Component, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { parseApiError } from '../../core/api/api-error';
import { ManagerApiService } from '../../core/api/manager-api.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { USERNAME_PATTERN, UserRecord, UsersPage } from '../../core/models/manager.models';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { NotificationService } from '../../core/navigation/notification.service';
import { DataGrid } from '../../shared/data-grid/data-grid';
import { Icon } from '../../shared/icon/icon';
import { PageHeading } from '../../shared/page-heading/page-heading';
import { toAbsoluteUrl, userDeepLinkUrl, userQueryParams } from '../../shared/routing/deep-link';
import { UserDialog, UserDialogMode, UserSavePayload } from './user-dialog/user-dialog';

@Component({
  selector: 'mr-users',
  imports: [PageHeading, DataGrid, Icon, UserDialog],
  templateUrl: './users.html',
  styleUrl: './users.scss',
})
export class Users {
  private readonly api = inject(ManagerApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly notifications = inject(NotificationService);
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
          if (key === 'home') {
            void this.router.navigateByUrl('/manager');
          }
        },
      );
    });

    this.destroyRef.onDestroy(() => {
      if (this.copiedTimer !== null) {
        window.clearTimeout(this.copiedTimer);
      }
    });

    void this.loadUsers(0);

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      void this.syncUserDialog(params.get('registro'), params.get('modo'));
    });
  }

  protected async loadUsers(index = 0): Promise<void> {
    const generation = ++this.usersGeneration;
    this.usersLoading.set(true);
    this.notifications.clearError();
    try {
      const data = await this.api.getUsers(index, 20);
      if (generation !== this.usersGeneration) return;
      this.usersPage.set(data);
      this.usersPageIndex.set(data.page.number);
    } catch {
      if (generation !== this.usersGeneration) return;
      this.notifications.setError(this.t().error);
    } finally {
      if (generation === this.usersGeneration) {
        this.usersLoading.set(false);
      }
    }
  }

  protected async openUserDialog(user: UserRecord, mode: 'view' | 'edit'): Promise<void> {
    this.notifications.clearError();
    this.formError.set('');
    await this.router.navigate(['/manager/users'], {
      queryParams: userQueryParams(user.id, mode),
    });
  }

  protected openCreateUser(): void {
    this.notifications.clearError();
    this.formError.set('');
    this.activeUser.set(null);
    this.dialogMode.set('create');
  }

  protected async switchToEdit(): Promise<void> {
    const user = this.activeUser();
    if (!user) return;
    await this.openUserDialog(user, 'edit');
  }

  protected async closeUserDialog(): Promise<void> {
    this.formError.set('');
    const wasCreate = this.dialogMode() === 'create';
    this.activeUser.set(null);
    this.dialogMode.set(null);
    if (!wasCreate) {
      await this.router.navigate(['/manager/users']);
    }
  }

  protected async saveUser(payload: UserSavePayload): Promise<void> {
    const person = this.activeUser();
    if (!payload.name || payload.name.length > 100) {
      this.formError.set(this.t().invalidUserForm);
      return;
    }
    if (!person) {
      if (
        !USERNAME_PATTERN.test(payload.username) ||
        !payload.password ||
        payload.password.length > 256
      ) {
        this.formError.set(this.t().invalidUserForm);
        return;
      }
    }

    try {
      this.busy.set(true);
      this.formError.set('');
      if (person) {
        await this.api.updateUser(person.id, { name: payload.name, enabled: payload.enabled });
      } else {
        await this.api.createUser({
          username: payload.username,
          name: payload.name,
          password: payload.password,
        });
      }
      await this.closeUserDialog();
      this.notifications.showNotice(this.t().userSaved);
      await this.loadUsers(this.usersPageIndex());
    } catch (err) {
      const parsed = parseApiError(err);
      this.formError.set(
        parsed.status === 409
          ? this.t().duplicateUser
          : parsed.status === 403
            ? this.t().protectedUser
            : parsed.status === 404
              ? this.t().notFound
              : this.t().error,
      );
    } finally {
      this.busy.set(false);
    }
  }

  protected async copyPageLink(): Promise<void> {
    try {
      await navigator.clipboard.writeText(toAbsoluteUrl(this.pageShareUrl()));
      this.pageCopied.set(true);
      if (this.copiedTimer !== null) window.clearTimeout(this.copiedTimer);
      this.copiedTimer = window.setTimeout(() => this.pageCopied.set(false), 1800);
    } catch {
      this.pageCopied.set(false);
    }
  }

  private async syncUserDialog(id: string | null, modeParam: string | null): Promise<void> {
    const generation = ++this.personGeneration;
    if (!id) {
      if (this.dialogMode() !== 'create') {
        this.activeUser.set(null);
        this.dialogMode.set(null);
        this.formError.set('');
      }
      return;
    }

    const mode: 'view' | 'edit' = modeParam === 'edit' ? 'edit' : 'view';
    this.formError.set('');
    try {
      const person = await this.api.getUser(id);
      if (generation !== this.personGeneration) return;
      this.activeUser.set(person);
      this.dialogMode.set(mode);
    } catch (err) {
      if (generation !== this.personGeneration) return;
      const parsed = parseApiError(err);
      this.notifications.setError(parsed.status === 404 ? this.t().notFound : this.t().error);
      this.activeUser.set(null);
      this.dialogMode.set(null);
    }
  }
}
