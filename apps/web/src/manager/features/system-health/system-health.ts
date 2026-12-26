import { Component, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { I18nService } from '../../core/i18n/i18n.service';
import { BreadcrumbsService } from '../../core/navigation/breadcrumbs.service';
import { PageHeading } from '../../shared/page-heading/page-heading';

@Component({
  selector: 'mr-system-health',
  imports: [PageHeading, CardModule, TagModule, ButtonModule],
  templateUrl: './system-health.html',
  styleUrl: './system-health.css',
})
export class SystemHealth {
  private readonly breadcrumbs = inject(BreadcrumbsService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);

  protected readonly ranges = ['15m', '1h', '6h', '24h'] as const;
  protected readonly selectedRange = signal<(typeof this.ranges)[number]>('1h');

  protected readonly services = signal([
    { name: 'Spring Boot Backend', status: 'UP', detail: 'Java 25 · Boot 4.2.1 · Modulith 2.2.0' },
    { name: 'PostgreSQL 17', status: 'UP', detail: 'Flyway V1–V9 ready' },
    { name: 'Keycloak 26.4.7', status: 'UP', detail: 'OIDC + PKCE · RS256' },
    { name: 'Local Discovery Agent', status: 'STANDBY', detail: 'Java 25 · Javalin + Swing/FlatLaf' },
  ]);

  constructor() {
    effect(() => {
      const dict = this.i18n.t();
      this.breadcrumbs.setItems(
        [
          { key: 'home', label: dict.home },
          { key: 'system-health', label: 'Stack Health', current: true },
        ],
        (key) => {
          if (key === 'home') void this.router.navigateByUrl('/manager');
        },
      );
    });
  }
}
