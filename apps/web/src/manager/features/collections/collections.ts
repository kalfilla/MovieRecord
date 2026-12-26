import { Component, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { TagModule } from 'primeng/tag';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { PageHeading } from '../../shared/page-heading/page-heading';

interface CollectionRow {
  id: string;
  name: string;
  tier: 'PRIVATE' | 'SHARED' | 'PUBLIC';
  access: 'RO' | 'RW';
  rev: number;
  items: number;
}

@Component({
  selector: 'mr-collections',
  imports: [PageHeading, TabsModule, TableModule, TagModule, ButtonModule],
  templateUrl: './collections.html',
  styleUrl: './collections.css',
})
export class Collections {
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);

  protected readonly collections = signal<CollectionRow[]>([
    { id: 'col-1', name: 'Studio Ghibli', tier: 'PUBLIC', access: 'RO', rev: 14, items: 22 },
    { id: 'col-2', name: 'Familia · Fin de Semana', tier: 'SHARED', access: 'RW', rev: 6, items: 15 },
    { id: 'col-3', name: 'Mis Pendientes', tier: 'PRIVATE', access: 'RW', rev: 3, items: 9 },
  ]);

  constructor() {
    effect(() => {
      const dict = this.i18n.t();
      this.breadcrumbs.setItems(
        [
          { key: 'home', label: dict.home },
          { key: 'collections', label: 'Collections', current: true },
        ],
        (key) => {
          if (key === 'home') void this.router.navigateByUrl('/manager');
        },
      );
    });
  }

  protected publish(col: CollectionRow): void {
    this.collections.update((rows) =>
      rows.map((r) => (r.id === col.id ? { ...r, rev: r.rev + 1 } : r)),
    );
  }
}
