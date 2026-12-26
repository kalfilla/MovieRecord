import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { Table } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { Tooltip } from 'primeng/tooltip';
import {
  LibraryDto,
  LibraryProposalDto,
  ManagerApiService,
} from '../../core/api/manager-api.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { NotificationService } from '../../core/navigation/notification.service';
import { PageHeading } from '../../shared/page-heading/page-heading';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-libraries',
  imports: [PageHeading, Table, Tag, ButtonDirective, Tooltip],
  templateUrl: './libraries.html',
  styleUrl: './libraries.css',
})
export class Libraries {
  private readonly api = inject(ManagerApiService);
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);

  protected readonly t = this.i18n.t;
  protected readonly libraries = signal<LibraryDto[]>([]);
  protected readonly proposals = signal<LibraryProposalDto[]>([]);

  constructor() {
    effect(() => {
      const dict = this.i18n.t();
      this.breadcrumbs.setItems(
        [
          { key: 'home', label: dict.home },
          { key: 'libraries', label: dict.navLibraries, current: true },
        ],
        (key) => {
          if (key === 'home') void this.router.navigateByUrl('/manager');
        },
      );
    });
    void this.load();
  }

  protected async load(): Promise<void> {
    const [libraries, proposals] = await Promise.all([
      this.api.getLibraries(),
      this.api.getLibraryProposals(),
    ]);
    this.libraries.set(libraries);
    this.proposals.set(proposals);
  }

  protected async decide(id: string, decision: 'approve' | 'reject'): Promise<void> {
    try {
      await this.api.decideLibraryProposal(id, decision);
      this.notifications.showNotice(
        decision === 'approve'
          ? this.t().librariesApprovedNotice
          : this.t().librariesRejectedNotice,
      );
      await this.load();
    } catch {
      this.notifications.setError(this.t().error);
    }
  }
}
